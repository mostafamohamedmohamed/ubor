import { useEffect, useState } from "react";
import GoogleTextInput from "../components/GoogleTextInput";
import RideCard from "../components/RideCard";
import RydeMap from "../components/RydeMap";
import { icons, images } from "../constants";
import {
  useAuthStore,
  useLocationStore,
  useNavigationStore,
} from "../store";
import { Ride } from "../types";

export default function HomeTab() {
  const { user, signOut } = useAuthStore();
  const { setDestinationLocation, userAddress } = useLocationStore();
  const { setRideStep, ridesVersion } = useNavigationStore();

  const [recentRides, setRecentRides] = useState<Ride[]>([]);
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
        setRecentRides(Array.isArray(payload?.data) ? payload.data : []);
      })
      .catch(() => {
        if (!active) return;
        setError("Unable to load recent rides.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id, ridesVersion]);

  const handleDestinationPress = (location: {
    latitude: number;
    longitude: number;
    address: string;
  }) => {
    setDestinationLocation(location);
    setRideStep("find-ride");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10">
      {/* Mobile Header */}
      <div className="flex items-center justify-between mb-5 lg:hidden">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Welcome {user?.firstName}
        </h1>
        <button
          type="button"
          onClick={signOut}
          aria-label="Sign out"
          className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm hover:bg-slate-50 cursor-pointer"
        >
          <img src={icons.out} alt="Sign out" className="w-4 h-4" />
        </button>
      </div>

      {/* Desktop + Mobile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Column: Search + Recent Rides */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div>
            <h1 className="hidden lg:block text-2xl font-extrabold text-slate-900 mb-1">
              Welcome {user?.firstName}
            </h1>
            {userAddress && (
              <p className="text-xs font-medium text-slate-500 mb-3 truncate">
                Pickup: {userAddress}
              </p>
            )}
            <GoogleTextInput
              icon={icons.search}
              placeholder="Where do you want to go?"
              handlePress={handleDestinationPress}
            />
          </div>

          {/* Mobile Map View */}
          <div className="lg:hidden">
            <h2 className="text-lg font-bold text-slate-900 mb-3">
              Your current location
            </h2>
            <RydeMap className="h-[300px]" />
          </div>

          {/* Recent Rides */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Recent Rides
              </h2>
              <button
                type="button"
                onClick={() => setRideStep("find-ride")}
                className="text-sm font-semibold text-[#0286FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book a ride
              </button>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-red-600">
                {error}
              </div>
            ) : recentRides.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center">
                <img
                  src={images.noResult}
                  alt="No recent rides found"
                  className="w-36 h-36 object-contain mb-3"
                />
                <p className="text-sm font-medium text-slate-500">
                  No recent rides found
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRides.slice(0, 5).map((ride) => (
                  <RideCard key={ride.ride_id} ride={ride} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (Desktop): Sticky Live Map */}
        <div className="hidden lg:block lg:col-span-7">
          <div className="sticky top-24 h-[calc(100vh-8rem)] min-h-[540px] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-slate-900">
                Your current location
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Live nearby drivers
              </span>
            </div>
            <RydeMap className="flex-1 min-h-[480px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
