import React from "react";

interface CustomButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  bgVariant?: "primary" | "secondary" | "danger" | "outline" | "success";
  textVariant?: "primary" | "default" | "secondary" | "danger" | "success";
  IconLeft?: React.ReactNode;
  IconRight?: React.ReactNode;
}

const getBgVariantStyle = (variant: CustomButtonProps["bgVariant"]) => {
  switch (variant) {
    case "secondary":
      return "bg-slate-600 hover:bg-slate-700";
    case "danger":
      return "bg-red-500 hover:bg-red-600";
    case "success":
      return "bg-[#0CC25F] hover:bg-[#0aa852]";
    case "outline":
      return "bg-white hover:bg-slate-50 border border-slate-300 shadow-none";
    default:
      return "bg-[#0286FF] hover:bg-[#0272D9] shadow-md shadow-[#0286FF]/20";
  }
};

const getTextVariantStyle = (variant: CustomButtonProps["textVariant"]) => {
  switch (variant) {
    case "primary":
      return "text-slate-900";
    case "secondary":
      return "text-slate-100";
    case "danger":
      return "text-red-50";
    case "success":
      return "text-white";
    default:
      return "text-white";
  }
};

export default function CustomButton({
  title,
  bgVariant = "primary",
  textVariant = "default",
  IconLeft,
  IconRight,
  className = "",
  disabled,
  ...props
}: CustomButtonProps) {
  return (
    <button
      type={props.type ?? "button"}
      disabled={disabled}
      className={`w-full min-h-[48px] rounded-full px-6 py-3 flex items-center justify-center gap-2 font-bold text-base transition-all duration-150 active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${getBgVariantStyle(bgVariant)} ${className}`}
      {...props}
    >
      {IconLeft}
      <span className={getTextVariantStyle(textVariant)}>{title}</span>
      {IconRight}
    </button>
  );
}
