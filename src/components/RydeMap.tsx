import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { DEFAULT_LOCATION, DRIVER_OFFSETS, icons } from "../constants";
import { notifyQuotaExceededIfDetected } from "../lib/quota";
import { haversineKm } from "../lib/utils";
import { useDriverStore, useLocationStore } from "../store";
import { Driver, MarkerData } from "../types";

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

interface RouteOverlayProps {
  originLat: number | null;
  originLng: number | null;
  destLat: number | null;
  destLng: number | null;
  onRouteComputed: (durationMin: number | null, distanceMeters: number | null, error?: string | null) => void;
}

function RouteOverlay({
  originLat,
  originLng,
  destLat,
  destLng,
  onRouteComputed,
}: RouteOverlayProps) {
  const map = useMap();
  const routesLib = useMapsLibrary("routes");

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);
  const onRouteComputedRef = useRef(onRouteComputed);

  useEffect(() => {
    onRouteComputedRef.current = onRouteComputed;
  });

  useEffect(() => {
    if (
      originLat == null ||
      originLng == null ||
      destLat == null ||
      destLng == null
    ) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onRouteComputedRef.current(null, null, null);
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originLat.toFixed(5)},${originLng.toFixed(5)}->${destLat.toFixed(5)},${destLng.toFixed(5)}:DRIVING`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode: "DRIVING",
        fields: ["path", "distanceMeters", "durationMillis", "viewport"],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          onRouteComputedRef.current(null, null, "No driving route found.");
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: "#0286FF",
            strokeOpacity: 0.95,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 60);
        }

        const durationMin = Math.max(
          1,
          Math.round((primaryRoute.durationMillis ?? 0) / 60000),
        );
        const distanceMeters = primaryRoute.distanceMeters ?? 0;
        onRouteComputedRef.current(durationMin, distanceMeters, null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        notifyQuotaExceededIfDetected(err);
        console.error("Route computation failed:", err);
        onRouteComputedRef.current(
          null,
          null,
          "Unable to load route data. Please check your network or API quota.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originLat, originLng, destLat, destLng]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function MapCameraSync({
  lat,
  lng,
  hasDestination,
}: {
  lat: number;
  lng: number;
  hasDestination: boolean;
}) {
  const map = useMap();
  const prevRef = useRef<string>("");

  useEffect(() => {
    if (!map || hasDestination) return;
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (prevRef.current === key) return;
    prevRef.current = key;
    map.panTo({ lat, lng });
    map.setZoom(14);
  }, [map, lat, lng, hasDestination]);

  return null;
}

export default function RydeMap({
  className = "h-[320px] lg:h-full min-h-[320px]",
  interactiveDrivers = false,
}: {
  className?: string;
  interactiveDrivers?: boolean;
}) {
  const {
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
  } = useLocationStore();
  const {
    selectedDriver,
    setSelectedDriver,
    setDrivers,
    routeDurationMin,
    setRouteSummary,
  } = useDriverStore();

  const [rawDrivers, setRawDrivers] = useState<Driver[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/driver")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((payload) => {
        if (!active) return;
        if (Array.isArray(payload?.data)) {
          setRawDrivers(payload.data);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to fetch drivers:", err);
        setFetchError("Unable to load nearby drivers.");
      });
    return () => {
      active = false;
    };
  }, []);

  const originLat = userLatitude ?? DEFAULT_LOCATION.latitude;
  const originLng = userLongitude ?? DEFAULT_LOCATION.longitude;

  const markers: MarkerData[] = useMemo(() => {
    return rawDrivers.map((driver, index) => {
      const offset = DRIVER_OFFSETS[index % DRIVER_OFFSETS.length];
      const lat = originLat + offset.latOffset;
      const lng = originLng + offset.lngOffset;

      // Compute pickup time from haversine distance (~28 km/h urban speed)
      const pickupKm = haversineKm(lat, lng, originLat, originLng);
      const pickupMin = Math.max(2, Math.round((pickupKm / 28) * 60));

      // Combine real Google Routes trip duration when destination is set
      const fallbackTripKm =
        destinationLatitude != null && destinationLongitude != null
          ? haversineKm(
              originLat,
              originLng,
              destinationLatitude,
              destinationLongitude,
            )
          : 5;
      const tripMin =
        routeDurationMin ?? Math.max(6, Math.round((fallbackTripKm / 30) * 60));
      const totalMin = pickupMin + tripMin;

      // Differential vehicle tier pricing (SUV 5-seater slightly higher rate)
      const multiplier = driver.car_seats >= 5 ? 0.65 : 0.5;
      const price = Math.max(5.5, totalMin * multiplier + 2.0).toFixed(2);

      return {
        ...driver,
        latitude: lat,
        longitude: lng,
        title: `${driver.first_name} ${driver.last_name}`,
        pickupMinutes: pickupMin,
        time: totalMin,
        price,
      };
    });
  }, [
    rawDrivers,
    originLat,
    originLng,
    destinationLatitude,
    destinationLongitude,
    routeDurationMin,
  ]);

  useEffect(() => {
    if (markers.length > 0) {
      setDrivers(markers);
    }
  }, [markers, setDrivers]);

  const hasDestination =
    destinationLatitude != null && destinationLongitude != null;

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden bg-slate-200 border border-slate-200 ${className}`}
    >
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: originLat, lng: originLng }}
        defaultZoom={14}
        gestureHandling="greedy"
        disableDefaultUI={true}
        internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
        className="w-full h-full"
      >
        <MapCameraSync
          lat={originLat}
          lng={originLng}
          hasDestination={hasDestination}
        />

        <RouteOverlay
          originLat={userLatitude}
          originLng={userLongitude}
          destLat={destinationLatitude}
          destLng={destinationLongitude}
          onRouteComputed={(dur, dist, err) => setRouteSummary(dur, dist, err)}
        />

        {/* Current User Location Marker */}
        <AdvancedMarker
          position={{ lat: originLat, lng: originLng }}
          title="Your location"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0286FF]/20">
            <div className="w-4 h-4 rounded-full bg-[#0286FF] border-2 border-white shadow-md" />
          </div>
        </AdvancedMarker>

        {/* Nearby Driver Markers */}
        {markers.map((marker) => {
          const isSelected = selectedDriver === marker.id;
          return (
            <AdvancedMarker
              key={marker.id}
              position={{ lat: marker.latitude, lng: marker.longitude }}
              title={marker.title}
              onClick={
                interactiveDrivers ? () => setSelectedDriver(marker.id) : undefined
              }
            >
              <div
                className={`transition-transform duration-150 ${
                  isSelected ? "scale-125" : "hover:scale-110"
                }`}
              >
                <img
                  src={isSelected ? icons.selectedMarker : icons.marker}
                  alt={marker.title}
                  className="w-8 h-8 object-contain drop-shadow-sm"
                />
              </div>
            </AdvancedMarker>
          );
        })}

        {/* Destination Marker */}
        {hasDestination && (
          <AdvancedMarker
            position={{
              lat: destinationLatitude!,
              lng: destinationLongitude!,
            }}
            title="Destination"
          >
            <img
              src={icons.pin}
              alt="Destination"
              className="w-8 h-8 object-contain drop-shadow-md"
            />
          </AdvancedMarker>
        )}
      </GoogleMap>

      {fetchError && (
        <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 shadow-sm">
          {fetchError}
        </div>
      )}
    </div>
  );
}
