export interface Driver {
  id: number;
  first_name: string;
  last_name: string;
  profile_image_url: string;
  car_image_url: string;
  car_seats: number;
  rating: number;
  vehicle_model?: string;
}

export interface MarkerData extends Driver {
  latitude: number;
  longitude: number;
  title: string;
  time?: number;
  pickupMinutes?: number;
  price?: string;
}

export interface Ride {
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
    driver_id?: number;
    first_name: string;
    last_name: string;
    profile_image_url?: string;
    car_image_url?: string;
    car_seats: number;
    rating?: number;
  };
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  imageUrl: string;
}

export type AuthScreen = "welcome" | "sign-in" | "sign-up";
export type MainTab = "home" | "rides" | "chat" | "profile";
export type RideStep = "tabs" | "find-ride" | "confirm-ride" | "book-ride";
