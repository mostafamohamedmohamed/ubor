import { useState } from "react";
import { icons } from "../constants";
import { formatTime } from "../lib/utils";
import { MarkerData } from "../types";

interface DriverCardProps {
  item: MarkerData;
  selected: number | null;
  setSelected: () => void;
}

export default function DriverCard({
  item,
  selected,
  setSelected,
}: DriverCardProps) {
  const [avatarErr, setAvatarErr] = useState(false);
  const [carErr, setCarErr] = useState(false);
  const isSelected = selected === item.id;

  return (
    <button
      type="button"
      onClick={setSelected}
      className={`w-full text-left flex items-center justify-between gap-3 py-4 px-4 rounded-2xl border transition-all duration-150 cursor-pointer ${
        isSelected
          ? "bg-[#E6F3FF] border-[#0286FF] shadow-sm"
          : "bg-white border-slate-200/80 hover:border-slate-300"
      }`}
    >
      {!avatarErr ? (
        <img
          src={item.profile_image_url}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={() => setAvatarErr(true)}
          className="w-14 h-14 rounded-full object-cover shrink-0 border border-slate-200"
        />
      ) : (
        <div className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-base shrink-0">
          {item.first_name[0]}
          {item.last_name[0]}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-base font-semibold text-slate-900 truncate">
            {item.title}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 tabular-nums shrink-0">
            <img src={icons.star} alt="Rating" className="w-3.5 h-3.5" />
            {Number(item.rating).toFixed(1)}
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-sm text-slate-600 tabular-nums">
          <span className="inline-flex items-center gap-1 font-bold text-slate-900">
            <img src={icons.dollar} alt="" className="w-3.5 h-3.5" />$
            {item.price ?? "12.50"}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            |
          </span>
          <span>{formatTime(item.time ?? 15)}</span>
          <span aria-hidden="true" className="text-slate-300">
            |
          </span>
          <span>{item.car_seats} seats</span>
        </div>
      </div>

      {!carErr ? (
        <img
          src={item.car_image_url}
          alt={item.vehicle_model ?? "Vehicle"}
          referrerPolicy="no-referrer"
          onError={() => setCarErr(true)}
          className="w-20 h-14 object-contain rounded-lg shrink-0 mix-blend-multiply"
        />
      ) : (
        <div className="w-16 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-500 shrink-0">
          Car
        </div>
      )}
    </button>
  );
}
