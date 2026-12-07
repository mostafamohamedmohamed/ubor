export const images = {
  onboarding1: "/assets/images/onboarding1.png",
  onboarding2: "/assets/images/onboarding2.png",
  onboarding3: "/assets/images/onboarding3.png",
  getStarted: "/assets/images/get-started.png",
  signUpCar: "/assets/images/signup-car.png",
  check: "/assets/images/check.png",
  noResult: "/assets/images/no-result.png",
  message: "/assets/images/message.png",
};

export const icons = {
  arrowDown: "/assets/icons/arrow-down.png",
  arrowUp: "/assets/icons/arrow-up.png",
  backArrow: "/assets/icons/back-arrow.png",
  chat: "/assets/icons/chat.png",
  checkmark: "/assets/icons/check.png",
  close: "/assets/icons/close.png",
  dollar: "/assets/icons/dollar.png",
  email: "/assets/icons/email.png",
  eyecross: "/assets/icons/eyecross.png",
  google: "/assets/icons/google.png",
  home: "/assets/icons/home.png",
  list: "/assets/icons/list.png",
  lock: "/assets/icons/lock.png",
  map: "/assets/icons/map.png",
  marker: "/assets/icons/marker.png",
  out: "/assets/icons/out.png",
  person: "/assets/icons/person.png",
  pin: "/assets/icons/pin.png",
  point: "/assets/icons/point.png",
  profile: "/assets/icons/profile.png",
  search: "/assets/icons/search.png",
  selectedMarker: "/assets/icons/selected-marker.png",
  star: "/assets/icons/star.png",
  target: "/assets/icons/target.png",
  to: "/assets/icons/to.png",
};

export const onboarding = [
  {
    id: 1,
    title: "The perfect ride is just a tap away!",
    description:
      "Your journey begins with Ryde. Find your ideal ride effortlessly.",
    image: images.onboarding1,
  },
  {
    id: 2,
    title: "Best car in your hands with Ryde",
    description:
      "Discover the convenience of finding your perfect ride with Ryde",
    image: images.onboarding2,
  },
  {
    id: 3,
    title: "Your ride, your way. Let's go!",
    description:
      "Enter your destination, sit back, and let us take care of the rest.",
    image: images.onboarding3,
  },
];

// Deterministic local offsets around user's location so drivers stay stable on re-renders
export const DRIVER_OFFSETS: ReadonlyArray<{ latOffset: number; lngOffset: number }> = [
  { latOffset: 0.0042, lngOffset: -0.0038 },
  { latOffset: -0.0031, lngOffset: 0.0049 },
  { latOffset: 0.0024, lngOffset: 0.0036 },
  { latOffset: -0.0046, lngOffset: -0.0027 },
];

export const DEFAULT_LOCATION = {
  latitude: 37.7749,
  longitude: -122.4194,
  address: "San Francisco, CA",
};
