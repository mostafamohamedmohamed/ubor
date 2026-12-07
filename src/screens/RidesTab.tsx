import { useEffect, useState } from "react";
import RideCard from "../components/RideCard";
import { images } from "../constants";
import { useAuthStore, useNavigationStore } from "../store";
import { Ride } from "../types";

export default function RidesTab() {
  const { user } = useAuthStore();
  const { ridesVersion } = useNavigationStore();

  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`/api/ride/${encodeURIComponent(user.id)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((payload) => {
        if (!active) return;
        setRides(Array.isArray(payload?.data) ? payload.data : []);
      })
      .catch(() => {
        if (!active) return;
        setError("Unable to load ride history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, ridesVersion]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">All Rides</h1>
        <span className="text-sm font-medium text-slate-500 tabular-nums">
          {rides.length} {rides.length === 1 ? "trip" : "trips"}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-red-600">
          {error}
        </div>
      ) : rides.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 flex flex-col items-center justify-center text-center">
          <img
            src={images.noResult}
            alt="No recent rides found"
            className="w-40 h-40 object-contain mb-3"
          />
          <p className="text-base font-medium text-slate-500">
            No recent rides found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {rides.map((ride) => (
            <RideCard key={ride.ride_id} ride={ride} />
          ))}
        </div>
      )}
    </div>
  );
}
