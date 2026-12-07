import React, { useState } from "react";
import CustomButton from "../components/CustomButton";
import InputField from "../components/InputField";
import { icons, images } from "../constants";
import { useAuthStore } from "../store";

export default function AuthScreen({ mode }: { mode: "sign-in" | "sign-up" }) {
  const { setAuthScreen, signIn } = useAuthStore();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [verificationState, setVerificationState] = useState<
    "default" | "pending" | "success"
  >("default");
  const [verificationCode, setVerificationCode] = useState("12345");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const buildProfile = (name: string, email: string) => {
    const cleanName = name.trim() || email.split("@")[0] || "Rider";
    const parts = cleanName.split(/\s+/);
    const firstName = parts[0] || "Rider";
    const lastName = parts.slice(1).join(" ") || "User";
    return {
      id: `usr_${email.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`.trim(),
      email: email.trim(),
      phone: "+1 (415) 555-0192",
      imageUrl: "",
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.email.trim() || !form.password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (mode === "sign-up") {
      if (!form.name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      setVerificationState("pending");
      return;
    }

    // Sign in
    setLoading(true);
    try {
      const profile = buildProfile(form.email.split("@")[0], form.email);
      await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profile.id,
          name: profile.fullName,
          email: profile.email,
        }),
      });
      signIn(profile);
    } catch {
      setError("Log in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    if (verificationCode.trim().length < 4) {
      setVerifyError("Please enter the verification code.");
      return;
    }

    setLoading(true);
    try {
      const profile = buildProfile(form.name, form.email);
      await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profile.id,
          name: profile.fullName,
          email: profile.email,
        }),
      });
      setVerificationState("success");
    } catch {
      setVerifyError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const profile = buildProfile("Alex Mercer", "alex.mercer@gmail.com");
    try {
      await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profile.id,
          name: profile.fullName,
          email: profile.email,
        }),
      });
      signIn(profile);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex items-center justify-center p-0 sm:p-6">
      <div className="w-full max-w-5xl bg-white sm:rounded-3xl sm:border sm:border-slate-200/80 sm:shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-2 min-h-screen sm:min-h-[640px]">
        {/* Hero Car Image Column */}
        <div className="relative h-[220px] sm:h-[260px] lg:h-full bg-slate-100">
          <img
            src={images.signUpCar}
            alt="Ryde vehicle"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-white via-white/25 to-transparent lg:bg-gradient-to-t lg:from-black/75 lg:via-black/20 lg:to-transparent" />
          <div className="absolute bottom-5 left-6 right-6">
            <p className="hidden lg:block text-sm font-semibold text-white/80 mb-1">
              Ryde
            </p>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 lg:text-white">
              {mode === "sign-up" ? "Create Your Account" : "Welcome"}
            </h1>
          </div>
        </div>

        {/* Form Column */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <form onSubmit={handleSubmit} className="space-y-1">
            {mode === "sign-up" && (
              <InputField
                label="Name"
                placeholder="Enter name"
                icon={icons.person}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            )}

            <InputField
              label="Email"
              placeholder="Enter email"
              type="email"
              icon={icons.email}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <InputField
              label="Password"
              placeholder="Enter password"
              icon={icons.lock}
              secureTextEntry={true}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            {error && (
              <p role="alert" className="text-sm text-red-600 font-medium pt-1">
                {error}
              </p>
            )}

            <div className="pt-4">
              <CustomButton
                type="submit"
                title={mode === "sign-up" ? "Sign Up" : "Sign In"}
                disabled={loading}
              />
            </div>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#CED1DD]" />
            <span className="text-sm font-medium text-slate-500">Or</span>
            <div className="flex-1 h-px bg-[#CED1DD]" />
          </div>

          <CustomButton
            title="Log In with Google"
            bgVariant="outline"
            textVariant="primary"
            onClick={handleGoogleSignIn}
            disabled={loading}
            IconLeft={
              <img
                src={icons.google}
                alt=""
                className="w-5 h-5 object-contain"
              />
            }
          />

          <p className="text-base text-center text-[#858585] mt-8">
            {mode === "sign-up"
              ? "Already have an account? "
              : "Don't have an account? "}
            <button
              type="button"
              onClick={() =>
                setAuthScreen(mode === "sign-up" ? "sign-in" : "sign-up")
              }
              className="font-semibold text-[#0286FF] hover:underline cursor-pointer"
            >
              {mode === "sign-up" ? "Log In" : "Sign Up"}
            </button>
          </p>
        </div>
      </div>

      {/* Email Verification Modal */}
      {verificationState === "pending" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-7 shadow-2xl">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
              Verification
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              We've sent a verification code to{" "}
              <span className="font-semibold text-slate-900">{form.email}</span>
              . (Demo code: 12345)
            </p>
            <form onSubmit={handleVerifyEmail}>
              <InputField
                label="Code"
                icon={icons.lock}
                placeholder="12345"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
              />
              {verifyError && (
                <p role="alert" className="text-sm text-red-600 mt-1">
                  {verifyError}
                </p>
              )}
              <CustomButton
                type="submit"
                title={loading ? "Verifying..." : "Verify Email"}
                bgVariant="success"
                className="mt-5"
                disabled={loading}
              />
            </form>
          </div>
        </div>
      )}

      {/* Verification Success Modal */}
      {verificationState === "success" && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 text-center shadow-2xl">
            <img
              src={images.check}
              alt="Verified"
              className="w-24 h-24 mx-auto mb-5 object-contain"
            />
            <h2 className="text-3xl font-bold text-slate-900">Verified</h2>
            <p className="text-base text-slate-500 mt-2">
              You have successfully verified your account.
            </p>
            <CustomButton
              title="Browse Home"
              className="mt-6"
              onClick={() => {
                const profile = buildProfile(form.name, form.email);
                setVerificationState("default");
                signIn(profile);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
