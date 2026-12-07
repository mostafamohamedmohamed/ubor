import CustomButton from "../components/CustomButton";
import DriverCard from "../components/DriverCard";
import GoogleTextInput from "../components/GoogleTextInput";
import Payment from "../components/Payment";
import RydeMap from "../components/RydeMap";
import { icons } from "../constants";
import { formatTime } from "../lib/utils";
import {
  useAuthStore,
  useDriverStore,
  useLocationStore,
  useNavigationStore,
} from "../store";

export default function RideFlowScreen() {
  const { user } = useAuthStore();
  const {
    userAddress,
    destinationAddress,
    destinationLatitude,
    destinationLongitude,
    setUserLocation,
    setDestinationLocation,
  } = useLocationStore();
  const {
    drivers,
    selectedDriver,
    setSelectedDriver,
    routeDurationMin,
    routeDistanceMeters,
    routeError,
  } = useDriverStore();
  const { rideStep, setRideStep } = useNavigationStore();

  const title =
    rideStep === "find-ride"
      ? "Ride"
      : rideStep === "confirm-ride"
        ? "Choose a Rider"
        : "Book Ride";

  const handleBack = () => {
    if (rideStep === "book-ride") {
      setRideStep("confirm-ride");
    } else if (rideStep === "confirm-ride") {
      setRideStep("find-ride");
    } else {
      setRideStep("tabs");
    }
  };

  const driverDetails =
    drivers.find((d) => d.id === selectedDriver) ?? drivers[0];

  const canProceedFindRide =
    destinationLatitude != null && destinationLongitude != null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-10">
      {/* Top Back Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-sm hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
        >
          <img
            src={icons.backArrow}
            alt="Back"
            className="w-5 h-5 object-contain"
          />
        </button>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
      </div>

      {/* Responsive Split: Map + Action Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Map Column */}
        <div className="lg:col-span-7 order-1 lg:order-2">
          <RydeMap
            className="h-[300px] sm:h-[360px] lg:h-[calc(100vh-10rem)] min-h-[300px]"
            interactiveDrivers={rideStep === "confirm-ride"}
          />
        </div>

        {/* Sheet / Controls Column */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
            {rideStep === "find-ride" && (
              <div className="space-y-5">
                <div>
                  <label className="block text-base font-semibold text-slate-900 mb-2.5">
                    From
                  </label>
                  <GoogleTextInput
                    icon={icons.target}
                    initialLocation={userAddress}
                    placeholder="Pickup location"
                    handlePress={(loc) => setUserLocation(loc)}
                  />
                </div>

                <div>
                  <label className="block text-base font-semibold text-slate-900 mb-2.5">
                    To
                  </label>
                  <GoogleTextInput
                    icon={icons.map}
                    initialLocation={destinationAddress}
                    placeholder="Where do you want to go?"
                    handlePress={(loc) => setDestinationLocation(loc)}
                  />
                </div>

                {routeError && (
                  <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                    {routeError}
                  </p>
                )}

                {routeDurationMin != null && routeDistanceMeters != null && (
                  <div className="flex items-center justify-between bg-[#F6F8FA] rounded-xl px-4 py-3 text-sm tabular-nums">
                    <span className="font-medium text-slate-500">
                      Estimated Trip
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatTime(routeDurationMin)} ·{" "}
                      {(routeDistanceMeters / 1000).toFixed(1)} km
                    </span>
                  </div>
                )}

                <CustomButton
                  title="Find Now"
                  disabled={!canProceedFindRide}
                  onClick={() => {
                    if (selectedDriver == null && drivers.length > 0) {
                      setSelectedDriver(drivers[0].id);
                    }
                    setRideStep("confirm-ride");
                  }}
                />
              </div>
            )}

            {rideStep === "confirm-ride" && (
              <div>
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {drivers.map((driver) => (
                    <DriverCard
                      key={driver.id}
                      item={driver}
                      selected={selectedDriver}
                      setSelected={() => setSelectedDriver(driver.id)}
                    />
                  ))}
                </div>

                <div className="mt-6">
                  <CustomButton
                    title="Select Ride"
                    disabled={drivers.length === 0}
                    onClick={() => {
                      if (selectedDriver == null && drivers.length > 0) {
                        setSelectedDriver(drivers[0].id);
                      }
                      setRideStep("book-ride");
                    }}
                  />
                </div>
              </div>
            )}

            {rideStep === "book-ride" && driverDetails && (
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-4">
                  Ride Information
                </h2>

                <div className="flex flex-col items-center justify-center py-3">
                  <img
                    src={driverDetails.profile_image_url}
                    alt={driverDetails.title}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-full object-cover border border-slate-200 shadow-sm"
                  />
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-lg font-semibold text-slate-900">
                      {driverDetails.title}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 tabular-nums">
                      <img src={icons.star} alt="Rating" className="w-4 h-4" />
                      {Number(driverDetails.rating).toFixed(1)}
                    </span>
                  </div>
                </div>

                <div className="bg-[#E6F3FF] rounded-2xl px-5 py-2 mt-4 divide-y divide-white">
                  <div className="flex items-center justify-between py-3 text-base">
                    <span className="text-slate-700">Ride Price</span>
                    <span className="font-bold text-[#0CC25F] tabular-nums">
                      ${driverDetails.price ?? "14.50"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3 text-base">
                    <span className="text-slate-700">Pickup Time</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatTime(driverDetails.time ?? 15)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-3 text-base">
                    <span className="text-slate-700">Car Seats</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {driverDetails.car_seats}
                    </span>
                  </div>
                </div>

                <div className="mt-5 divide-y divide-[#EBEBEB] border-y border-[#EBEBEB]">
                  <div className="flex items-center gap-3 py-3.5">
                    <img
                      src={icons.to}
                      alt="Origin"
                      className="w-5 h-5 shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {userAddress ?? "Current Location"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 py-3.5">
                    <img
                      src={icons.point}
                      alt="Destination"
                      className="w-5 h-5 shrink-0"
                    />
                    <span className="text-sm font-medium text-slate-800 truncate">
                      {destinationAddress ?? "Destination"}
                    </span>
                  </div>
                </div>

                <Payment
                  fullName={user?.fullName ?? "Ryde User"}
                  email={user?.email ?? "rider@ryde.app"}
                  userId={user?.id ?? "usr_guest"}
                  amount={driverDetails.price ?? "14.50"}
                  driverId={driverDetails.id}
                  rideTime={driverDetails.time ?? 15}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
