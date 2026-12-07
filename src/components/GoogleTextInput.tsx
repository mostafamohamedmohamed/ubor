import { useCallback, useEffect, useRef, useState } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { icons } from "../constants";
import { useAutocompleteSuggestions } from "../hooks/useAutocompleteSuggestions";
import { notifyQuotaExceededIfDetected } from "../lib/quota";

interface GoogleTextInputProps {
  icon?: string;
  initialLocation?: string | null;
  placeholder?: string;
  containerClassName?: string;
  inputClassName?: string;
  handlePress: (location: {
    latitude: number;
    longitude: number;
    address: string;
  }) => void;
}

export default function GoogleTextInput({
  icon,
  initialLocation,
  placeholder = "Where do you want to go?",
  containerClassName = "",
  inputClassName = "",
  handlePress,
}: GoogleTextInputProps) {
  const placesLib = useMapsLibrary("places");
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(isOpen ? query : "");

  useEffect(() => {
    if (initialLocation) {
      setQuery(initialLocation);
    }
  }, [initialLocation]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleSuggestionClick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;

      const place = suggestion.placePrediction.toPlace();
      const labelText = suggestion.placePrediction.text?.text ?? "";
      setIsSelecting(true);

      try {
        await place.fetchFields({
          fields: ["location", "viewport", "displayName", "formattedAddress"],
        });

        const loc = place.location;
        if (loc) {
          const lat = typeof loc.lat === "function" ? loc.lat() : (loc as unknown as google.maps.LatLngLiteral).lat;
          const lng = typeof loc.lng === "function" ? loc.lng() : (loc as unknown as google.maps.LatLngLiteral).lng;
          const address =
            place.formattedAddress ||
            place.displayName ||
            labelText;

          setQuery(address);
          setIsOpen(false);
          resetSession();
          handlePress({ latitude: lat, longitude: lng, address });
        }
      } catch (err: unknown) {
        notifyQuotaExceededIfDetected(err);
        console.error("Place detail fetch halted:", err);
      } finally {
        setIsSelecting(false);
      }
    },
    [placesLib, handlePress, resetSession],
  );

  return (
    <div ref={wrapperRef} className={`relative z-30 ${containerClassName}`}>
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-white border border-slate-200 focus-within:border-[#0286FF] shadow-sm transition-colors">
        <img
          src={icon ?? icons.search}
          alt=""
          className="w-5 h-5 shrink-0 object-contain opacity-80"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`w-full bg-transparent text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 placeholder:font-medium focus:outline-none min-h-[32px] ${inputClassName}`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              resetSession();
              setIsOpen(true);
            }}
            aria-label="Clear search"
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
          >
            <img src={icons.close} alt="Clear" className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && (isLoading || isSelecting || error || suggestions.length > 0) && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden z-40 max-h-72 overflow-y-auto">
          {(isLoading || isSelecting) && (
            <div className="px-4 py-3 text-sm text-slate-500">
              {isSelecting ? "Loading location details..." : "Searching places..."}
            </div>
          )}

          {error && !isLoading && (
            <div
              role="alert"
              className="px-4 py-3 text-sm text-amber-800 bg-amber-50 flex items-center justify-between gap-3"
            >
              <span>Could not load place suggestions.</span>
              <button
                type="button"
                onClick={retry}
                className="px-3 py-1 rounded-lg bg-amber-900 text-white text-xs font-semibold hover:bg-amber-800 whitespace-nowrap shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading &&
            suggestions.map((suggestion) => {
              const pred = suggestion.placePrediction;
              if (!pred) return null;
              return (
                <button
                  key={pred.placeId || pred.text.text}
                  type="button"
                  onClick={() => {
                    void handleSuggestionClick(suggestion);
                  }}
                  className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-[#F5F8FF] transition-colors border-b border-slate-100 last:border-b-0 min-h-[44px]"
                >
                  <img
                    src={icons.pin}
                    alt=""
                    className="w-4 h-4 shrink-0 opacity-70"
                  />
                  <span className="text-sm font-medium text-slate-800 truncate">
                    {pred.text.text}
                  </span>
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}
