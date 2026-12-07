import { icons } from "../constants";
import { formatDate, formatTime } from "../lib/utils";
import { Ride } from "../types";

function MiniRoutePreview({
  originLat,
  originLng,
  destLat,
  destLng,
}: {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}) {
  // Deterministic subtle rotation/curve based on coordinates
  const dx = destLng - originLng;
  const dy = destLat - originLat;
  const curveShift = Math.max(-14, Math.min(14, (dx - dy) * 200));

  return (
    <div className="w-[84px] h-[92px] rounded-xl overflow-hidden bg-[#EEF3F8] border border-slate-200/80 shrink-0 relative">
      <svg
        viewBox="0 0 84 92"
        className="w-full h-full"
        aria-hidden="true"
      >
        <rect width="84" height="92" fill="#EEF3F8" />
        {/* Stylized street grid */}
        <path
          d="M0 22 H84 M0 46 H84 M0 70 H84 M20 0 V92 M48 0 V92 M72 0 V92"
          stroke="#DCE4EE"
          strokeWidth="1.5"
        />
        <path
          d="M0 34 L84 58"
          stroke="#E4EBF3"
          strokeWidth="3"
        />
        {/* Route path */}
        <path
          d={`M22 68 Q ${42 + curveShift} 46, 62 24`}
          fill="none"
          stroke="#0286FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Origin marker */}
        <circle cx="22" cy="68" r="5" fill="#111827" stroke="#FFFFFF" strokeWidth="2" />
        {/* Destination marker */}
        <circle cx="62" cy="24" r="5.5" fill="#0CC25F" stroke="#FFFFFF" strokeWidth="2" />
      </svg>
    </div>
  );
}

export default function RideCard({ ride }: { ride: Ride }) {
  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-4">
        <MiniRoutePreview
          originLat={ride.origin_latitude}
          originLng={ride.origin_longitude}
          destLat={ride.destination_latitude}
          destLng={ride.destination_longitude}
        />

        <div className="flex-1 min-w-0 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={icons.to}
              alt="Origin"
              className="w-5 h-5 shrink-0 object-contain"
            />
            <p className="text-[15px] font-semibold text-slate-900 truncate">
              {ride.origin_address}
            </p>
          </div>

          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={icons.point}
              alt="Destination"
              className="w-5 h-5 shrink-0 object-contain"
            />
            <p className="text-[15px] font-semibold text-slate-900 truncate">
              {ride.destination_address}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 bg-[#F6F8FA] rounded-xl p-3.5 space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-slate-500">Date & Time</span>
          <span className="font-bold text-slate-900 tabular-nums text-right truncate">
            {formatDate(ride.created_at)}, {formatTime(ride.ride_time)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-slate-500">Driver</span>
          <span className="font-bold text-slate-900">
            {ride.driver.first_name} {ride.driver.last_name}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-slate-500">Car Seats</span>
          <span className="font-bold text-slate-900 tabular-nums">
            {ride.driver.car_seats}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-slate-500">Fare</span>
          <span className="font-bold text-slate-900 tabular-nums">
            ${Number(ride.fare_price).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
          <span className="font-medium text-slate-500">Payment Status</span>
          <span
            className={`font-bold capitalize ${
              ride.payment_status === "paid"
                ? "text-[#0CC25F]"
                : "text-red-500"
            }`}
          >
            {ride.payment_status}
          </span>
        </div>
      </div>
    </article>
  );
}
