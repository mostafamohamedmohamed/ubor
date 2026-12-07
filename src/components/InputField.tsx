import React, { useState } from "react";
import { icons } from "../constants";

interface InputFieldProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: string;
  secureTextEntry?: boolean;
  containerClassName?: string;
}

export default function InputField({
  label,
  icon,
  secureTextEntry = false,
  containerClassName = "",
  className = "",
  ...props
}: InputFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const inputType = secureTextEntry
    ? showPassword
      ? "text"
      : "password"
    : props.type ?? "text";

  return (
    <div className={`w-full my-2 ${containerClassName}`}>
      <label className="block text-[15px] font-semibold text-slate-900 mb-2">
        {label}
      </label>
      <div className="flex items-center bg-[#F5F5F5] rounded-full border border-[#EEEEEE] focus-within:border-[#0286FF] focus-within:bg-white transition-colors px-4 min-h-[48px]">
        {icon && (
          <img
            src={icon}
            alt=""
            className="w-5 h-5 mr-3 object-contain opacity-75 shrink-0"
          />
        )}
        <input
          {...props}
          type={inputType}
          className={`w-full py-3 bg-transparent text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none disabled:text-slate-600 ${className}`}
        />
        {secureTextEntry && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="p-2 -mr-2 text-slate-400 hover:text-slate-700 shrink-0 cursor-pointer"
          >
            <img
              src={icons.eyecross}
              alt=""
              className={`w-5 h-5 object-contain transition-opacity ${
                showPassword ? "opacity-100" : "opacity-50"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );
}
