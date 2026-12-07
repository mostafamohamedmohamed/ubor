import { useEffect, useState } from "react";
import { APIProvider } from "@vis.gl/react-google-maps";
import { DEFAULT_LOCATION, icons } from "./constants";
import AuthScreen from "./screens/AuthScreen";
import ChatTab from "./screens/ChatTab";
import HomeTab from "./screens/HomeTab";
import ProfileTab from "./screens/ProfileTab";
import RideFlowScreen from "./screens/RideFlowScreen";
import RidesTab from "./screens/RidesTab";
import WelcomeScreen from "./screens/WelcomeScreen";
import {
  useAuthStore,
  useLocationStore,
  useNavigationStore,
} from "./store";
import { MainTab } from "./types";

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? "";

const TABS: ReadonlyArray<{ id: MainTab; label: string; icon: string }> = [
  { id: "home", label: "Home", icon: icons.home },
  { id: "rides", label: "Rides", icon: icons.list },
  { id: "chat", label: "Chat", icon: icons.chat },
  { id: "profile", label: "Profile", icon: icons.profile },
];

function AuthenticatedShell() {
  const { signOut } = useAuthStore();
  const { userLatitude, setUserLocation } = useLocationStore();
  const { activeTab, rideStep, setActiveTab } = useNavigationStore();

  useEffect(() => {
    if (userLatitude != null) return;

    if (!navigator.geolocation) {
      setUserLocation(DEFAULT_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({
          latitude: lat,
          longitude: lng,
          address: `Current Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        });
      },
      () => {
        setUserLocation(DEFAULT_LOCATION);
      },
      { enableHighAccuracy: false, timeout: 6000 },
    );
  }, [userLatitude, setUserLocation]);

  return (
    <div className="min-h-screen bg-[#F6F8FA] flex flex-col">
      {/* Desktop Top Bar (3-zone Top Bar Contract) */}
      <header className="hidden lg:flex items-center justify-between gap-8 px-8 h-16 bg-white border-b border-slate-200 sticky top-0 z-30">
        <button
          type="button"
          onClick={() => setActiveTab("home")}
          className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ryde
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-8 text-sm font-semibold text-slate-600"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id && rideStep === "tabs";
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  isActive
                    ? "text-slate-900 border-[#0286FF]"
                    : "border-transparent hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={signOut}
          className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Sign Out
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {rideStep !== "tabs" ? (
          <RideFlowScreen />
        ) : activeTab === "home" ? (
          <HomeTab />
        ) : activeTab === "rides" ? (
          <RidesTab />
        ) : activeTab === "chat" ? (
          <ChatTab />
        ) : (
          <ProfileTab />
        )}
      </main>

      {/* Mobile Floating Bottom Tab Bar (matching _layout.tsx) */}
      {rideStep === "tabs" && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-4 left-4 right-4 z-40 h-16 bg-[#333333] rounded-full px-4 flex items-center justify-around shadow-xl"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-label={tab.label}
                onClick={() => setActiveTab(tab.id)}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isActive ? "bg-[#0CC25F]" : "hover:bg-white/10"
                }`}
              >
                <img
                  src={tab.icon}
                  alt={tab.label}
                  className="w-6 h-6 object-contain brightness-0 invert"
                />
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default function App() {
  const { user, authScreen } = useAuthStore();
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", handler);
    return () => window.removeEventListener("gmp-quota-exceeded", handler);
  }, []);

  return (
    <>
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      {!user ? (
        authScreen === "welcome" ? (
          <WelcomeScreen />
        ) : (
          <AuthScreen mode={authScreen} />
        )
      ) : (
        <APIProvider
          apiKey={GOOGLE_MAPS_API_KEY}
          language="en"
          region="US"
          libraries={["places", "routes", "marker"]}
        >
          <AuthenticatedShell />
        </APIProvider>
      )}
    </>
  );
}
