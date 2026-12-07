import { useState } from "react";
import CustomButton from "../components/CustomButton";
import { onboarding } from "../constants";
import { useAuthStore } from "../store";

export default function WelcomeScreen() {
  const { setAuthScreen } = useAuthStore();
  const [activeIndex, setActiveIndex] = useState(0);

  const currentSlide = onboarding[activeIndex];
  const isLastSlide = activeIndex === onboarding.length - 1;

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between px-6 py-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          Ryde
        </span>
        <button
          type="button"
          onClick={() => setAuthScreen("sign-up")}
          className="px-4 py-2 text-sm font-bold text-slate-900 hover:text-[#0286FF] transition-colors min-h-[44px] cursor-pointer"
        >
          Skip
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 py-6">
        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full max-w-[380px] h-[280px] sm:h-[340px] object-contain"
          />
        </div>

        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1
            className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight max-w-md"
            style={{ textWrap: "balance" }}
          >
            {currentSlide.title}
          </h1>
          <p className="text-base font-medium text-[#858585] mt-4 max-w-md leading-relaxed">
            {currentSlide.description}
          </p>

          <div className="flex items-center gap-2 mt-8">
            {onboarding.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  idx === activeIndex
                    ? "w-10 bg-[#0286FF]"
                    : "w-6 bg-[#E2E8F0] hover:bg-slate-300"
                }`}
              />
            ))}
          </div>

          <div className="w-full max-w-sm mt-8">
            <CustomButton
              title={isLastSlide ? "Get Started" : "Next"}
              onClick={() => {
                if (isLastSlide) {
                  setAuthScreen("sign-up");
                } else {
                  setActiveIndex((prev) => prev + 1);
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 pt-2">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setAuthScreen("sign-in")}
          className="font-semibold text-[#0286FF] hover:underline cursor-pointer"
        >
          Sign In
        </button>
      </div>
    </div>
  );
}
