import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface DriverRecord {
  id: number;
  first_name: string;
  last_name: string;
  profile_image_url: string;
  car_image_url: string;
  car_seats: number;
  rating: number;
  vehicle_model: string;
}

export interface RideRecord {
  ride_id: number;
  origin_address: string;
  destination_address: string;
  origin_latitude: number;
  origin_longitude: number;
  destination_latitude: number;
  destination_longitude: number;
  ride_time: number;
  fare_price: number;
  payment_status: string;
  driver_id: number;
  user_id: string;
  created_at: string;
  driver: {
    driver_id: number;
    first_name: string;
    last_name: string;
    profile_image_url: string;
    car_image_url: string;
    car_seats: number;
    rating: number;
  };
}

const DRIVERS: DriverRecord[] = [
  {
    id: 1,
    first_name: "James",
    last_name: "Wilson",
    profile_image_url: "/src/assets/images/driver_james_wilson_1796654992169.jpg",
    car_image_url: "/src/assets/images/car_sedan_silver_1796654992146.jpg",
    car_seats: 4,
    rating: 4.8,
    vehicle_model: "Silver Executive Sedan",
  },
  {
    id: 2,
    first_name: "David",
    last_name: "Brown",
    profile_image_url: "/src/assets/images/driver_david_brown_1796654991643.jpg",
    car_image_url: "/src/assets/images/car_suv_black_1796654993835.jpg",
    car_seats: 5,
    rating: 4.6,
    vehicle_model: "Black Comfort SUV",
  },
  {
    id: 3,
    first_name: "Michael",
    last_name: "Johnson",
    profile_image_url: "/src/assets/images/driver_michael_johnson_1796654992130.jpg",
    car_image_url: "/src/assets/images/car_sedan_silver_1796654992146.jpg",
    car_seats: 4,
    rating: 4.7,
    vehicle_model: "Silver Executive Sedan",
  },
  {
    id: 4,
    first_name: "Robert",
    last_name: "Green",
    profile_image_url: "/src/assets/images/driver_robert_green_1796654992958.jpg",
    car_image_url: "/src/assets/images/car_suv_black_1796654993835.jpg",
    car_seats: 4,
    rating: 4.9,
    vehicle_model: "Black Comfort SUV",
  },
];

const INITIAL_SEED_RIDES: Omit<RideRecord, "user_id">[] = [
  {
    ride_id: 1,
    origin_address: "Market St & 4th St, San Francisco, CA",
    destination_address: "Ferry Building, San Francisco, CA",
    origin_latitude: 37.7858,
    origin_longitude: -122.4064,
    destination_latitude: 37.7955,
    destination_longitude: -122.3937,
    ride_time: 14,
    fare_price: 18.5,
    payment_status: "paid",
    driver_id: 2,
    created_at: "2026-12-05T14:20:00.000Z",
    driver: {
      driver_id: 2,
      first_name: "David",
      last_name: "Brown",
      profile_image_url: DRIVERS[1].profile_image_url,
      car_image_url: DRIVERS[1].car_image_url,
      car_seats: 5,
      rating: 4.6,
    },
  },
  {
    ride_id: 2,
    origin_address: "Mission Dolores Park, San Francisco, CA",
    destination_address: "Golden Gate Park, San Francisco, CA",
    origin_latitude: 37.7596,
    origin_longitude: -122.4269,
    destination_latitude: 37.7694,
    destination_longitude: -122.4862,
    ride_time: 22,
    fare_price: 24.0,
    payment_status: "paid",
    driver_id: 1,
    created_at: "2026-12-03T09:45:00.000Z",
    driver: {
      driver_id: 1,
      first_name: "James",
      last_name: "Wilson",
      profile_image_url: DRIVERS[0].profile_image_url,
      car_image_url: DRIVERS[0].car_image_url,
      car_seats: 4,
      rating: 4.8,
    },
  },
  {
    ride_id: 3,
    origin_address: "Union Square, San Francisco, CA",
    destination_address: "Pier 39, San Francisco, CA",
    origin_latitude: 37.7879,
    origin_longitude: -122.4075,
    destination_latitude: 37.8087,
    destination_longitude: -122.4098,
    ride_time: 16,
    fare_price: 16.25,
    payment_status: "paid",
    driver_id: 4,
    created_at: "2026-12-01T18:10:00.000Z",
    driver: {
      driver_id: 4,
      first_name: "Robert",
      last_name: "Green",
      profile_image_url: DRIVERS[3].profile_image_url,
      car_image_url: DRIVERS[3].car_image_url,
      car_seats: 4,
      rating: 4.9,
    },
  },
];

const ridesByUser = new Map<string, RideRecord[]>();
const usersStore = new Map<string, { id: string; name: string; email: string }>();
let nextRideId = 100;

function getOrSeedUserRides(userId: string): RideRecord[] {
  if (!ridesByUser.has(userId)) {
    ridesByUser.set(
      userId,
      INITIAL_SEED_RIDES.map((r) => ({ ...r, user_id: userId })),
    );
  }
  return ridesByUser.get(userId)!;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Drivers API
  app.get("/api/driver", (_req, res) => {
    res.json({ data: DRIVERS });
  });

  // Rides for user
  app.get("/api/ride/:id", (req, res) => {
    const userId = req.params.id;
    if (!userId) {
      res.status(400).json({ error: "Missing required user id" });
      return;
    }
    const userRides = [...getOrSeedUserRides(userId)].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    res.json({ data: userRides });
  });

  // Create Ride
  app.post("/api/ride/create", (req, res) => {
    const {
      origin_address,
      destination_address,
      origin_latitude,
      origin_longitude,
      destination_latitude,
      destination_longitude,
      ride_time,
      fare_price,
      payment_status,
      driver_id,
      user_id,
    } = req.body ?? {};

    if (
      !origin_address ||
      !destination_address ||
      origin_latitude == null ||
      origin_longitude == null ||
      destination_latitude == null ||
      destination_longitude == null ||
      ride_time == null ||
      fare_price == null ||
      !payment_status ||
      driver_id == null ||
      !user_id
    ) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }

    const driver = DRIVERS.find((d) => d.id === Number(driver_id)) ?? DRIVERS[0];
    const newRide: RideRecord = {
      ride_id: nextRideId++,
      origin_address: String(origin_address),
      destination_address: String(destination_address),
      origin_latitude: Number(origin_latitude),
      origin_longitude: Number(origin_longitude),
      destination_latitude: Number(destination_latitude),
      destination_longitude: Number(destination_longitude),
      ride_time: Math.max(1, Math.round(Number(ride_time))),
      fare_price: Number(fare_price),
      payment_status: String(payment_status),
      driver_id: driver.id,
      user_id: String(user_id),
      created_at: new Date().toISOString(),
      driver: {
        driver_id: driver.id,
        first_name: driver.first_name,
        last_name: driver.last_name,
        profile_image_url: driver.profile_image_url,
        car_image_url: driver.car_image_url,
        car_seats: driver.car_seats,
        rating: driver.rating,
      },
    };

    const existing = getOrSeedUserRides(String(user_id));
    existing.unshift(newRide);
    res.status(201).json({ data: newRide });
  });

  // User registration / upsert
  app.post("/api/user", (req, res) => {
    const { name, email, id } = req.body ?? {};
    if (!name || !email) {
      res.status(400).json({ error: "Missing required fields" });
      return;
    }
    const userId = id || `usr_${Date.now()}`;
    const record = { id: userId, name: String(name), email: String(email) };
    usersStore.set(userId, record);
    res.status(201).json({ data: record });
  });

  // Sandbox payment intent endpoints matching original Stripe API shape
  // TODO: Wire live Stripe SDK keys when configuring production billing
  app.post("/api/stripe/create", (req, res) => {
    const { name, email, amount } = req.body ?? {};
    if (!name || !email || !amount) {
      res.status(400).json({ error: "Missing required payment fields" });
      return;
    }
    const suffix = Math.random().toString(36).slice(2, 10);
    res.json({
      paymentIntent: {
        id: `pi_sandbox_${suffix}`,
        client_secret: `pi_sandbox_${suffix}_secret`,
        amount: Math.round(Number(amount) * 100),
      },
      customer: `cus_sandbox_${suffix}`,
    });
  });

  app.post("/api/stripe/pay", (req, res) => {
    const { payment_intent_id, client_secret } = req.body ?? {};
    if (!payment_intent_id || !client_secret) {
      res.status(400).json({ error: "Missing required payment confirmation fields" });
      return;
    }
    res.json({
      success: true,
      message: "Payment completed (demo checkout)",
      result: {
        id: payment_intent_id,
        client_secret,
        status: "succeeded",
      },
    });
  });

  // Static / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ryde server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
