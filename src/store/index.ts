import { create } from "zustand";
import {
  AuthScreen,
  MainTab,
  MarkerData,
  RideStep,
  UserProfile,
} from "../types";

const AUTH_STORAGE_KEY = "ryde_user_session";

function loadStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

interface AuthState {
  user: UserProfile | null;
  authScreen: AuthScreen;
  setAuthScreen: (screen: AuthScreen) => void;
  signIn: (profile: UserProfile) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  const initialUser = loadStoredUser();
  return {
    user: initialUser,
    authScreen: "welcome",
    setAuthScreen: (authScreen) => set({ authScreen }),
    signIn: (profile) => {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // Ignore storage write failure
      }
      set({ user: profile });
    },
    signOut: () => {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage remove failure
      }
      set({ user: null, authScreen: "sign-in" });
    },
  };
});

interface LocationState {
  userLatitude: number | null;
  userLongitude: number | null;
  userAddress: string | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  destinationAddress: string | null;
  setUserLocation: (loc: {
    latitude: number;
    longitude: number;
    address: string;
  }) => void;
  setDestinationLocation: (loc: {
    latitude: number;
    longitude: number;
    address: string;
  }) => void;
  clearDestination: () => void;
}

export const useLocationStore = create<LocationState>((set) => ({
  userLatitude: null,
  userLongitude: null,
  userAddress: null,
  destinationLatitude: null,
  destinationLongitude: null,
  destinationAddress: null,
  setUserLocation: ({ latitude, longitude, address }) => {
    set({
      userLatitude: latitude,
      userLongitude: longitude,
      userAddress: address,
    });
    const { selectedDriver, clearSelectedDriver } = useDriverStore.getState();
    if (selectedDriver !== null) clearSelectedDriver();
  },
  setDestinationLocation: ({ latitude, longitude, address }) => {
    set({
      destinationLatitude: latitude,
      destinationLongitude: longitude,
      destinationAddress: address,
    });
    const { selectedDriver, clearSelectedDriver } = useDriverStore.getState();
    if (selectedDriver !== null) clearSelectedDriver();
  },
  clearDestination: () => {
    set({
      destinationLatitude: null,
      destinationLongitude: null,
      destinationAddress: null,
    });
    useDriverStore.getState().clearSelectedDriver();
  },
}));

interface DriverState {
  drivers: MarkerData[];
  selectedDriver: number | null;
  routeDurationMin: number | null;
  routeDistanceMeters: number | null;
  routeError: string | null;
  setDrivers: (drivers: MarkerData[]) => void;
  setSelectedDriver: (driverId: number) => void;
  clearSelectedDriver: () => void;
  setRouteSummary: (
    durationMin: number | null,
    distanceMeters: number | null,
    error?: string | null,
  ) => void;
}

export const useDriverStore = create<DriverState>((set) => ({
  drivers: [],
  selectedDriver: null,
  routeDurationMin: null,
  routeDistanceMeters: null,
  routeError: null,
  setDrivers: (drivers) => set({ drivers }),
  setSelectedDriver: (driverId) => set({ selectedDriver: driverId }),
  clearSelectedDriver: () => set({ selectedDriver: null }),
  setRouteSummary: (routeDurationMin, routeDistanceMeters, routeError = null) =>
    set({ routeDurationMin, routeDistanceMeters, routeError }),
}));

interface NavigationState {
  activeTab: MainTab;
  rideStep: RideStep;
  ridesVersion: number;
  setActiveTab: (tab: MainTab) => void;
  setRideStep: (step: RideStep) => void;
  bumpRidesVersion: () => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  activeTab: "home",
  rideStep: "tabs",
  ridesVersion: 0,
  setActiveTab: (activeTab) => set({ activeTab, rideStep: "tabs" }),
  setRideStep: (rideStep) => set({ rideStep }),
  bumpRidesVersion: () => set((s) => ({ ridesVersion: s.ridesVersion + 1 })),
}));
