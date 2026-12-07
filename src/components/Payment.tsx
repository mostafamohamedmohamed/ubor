import React, { useState } from "react";
import { images } from "../constants";
import { useLocationStore, useNavigationStore } from "../store";
import CustomButton from "./CustomButton";

interface PaymentProps {
  fullName: string;
  email: string;
  userId: string;
  amount: string;
  driverId: number;
  rideTime: number;
}

export default function Payment({
  fullName,
  email,
  userId,
  amount,
  driverId,
  rideTime,
}: PaymentProps) {
  const {
    userAddress,
    userLatitude,
    userLongitude,
    destinationAddress,
    destinationLatitude,
    destinationLongitude,
    clearDestination,
  } = useLocationStore();
  const { setActiveTab, bumpRidesVersion } = useNavigationStore();

  const [showCheckoutSheet, setShowCheckoutSheet] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("424");

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userAddress || !destinationAddress || userLatitude == null || userLongitude == null || destinationLatitude == null || destinationLongitude == null) {
      setError("Pickup and destination locations are required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // 1. Create sandbox payment intent
      const intentRes = await fetch("/api/stripe/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName || email.split("@")[0],
          email,
          amount,
        }),
      });
      if (!intentRes.ok) throw new Error("Could not initialize payment.");
      const { paymentIntent, customer } = await intentRes.json();

      // 2. Confirm sandbox payment
      const payRes = await fetch("/api/stripe/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_method_id: "pm_card_visa_sandbox",
          payment_intent_id: paymentIntent.id,
          customer_id: customer,
          client_secret: paymentIntent.client_secret,
        }),
      });
      if (!payRes.ok) throw new Error("Payment confirmation failed.");

      // 3. Persist the booked ride
      const rideRes = await fetch("/api/ride/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin_address: userAddress,
          destination_address: destinationAddress,
          origin_latitude: userLatitude,
          origin_longitude: userLongitude,
          destination_latitude: destinationLatitude,
          destination_longitude: destinationLongitude,
          ride_time: Math.max(1, Math.round(rideTime)),
          fare_price: Number(amount),
          payment_status: "paid",
          driver_id: driverId,
          user_id: userId,
        }),
      });
      if (!rideRes.ok) throw new Error("Failed to record booked ride.");

      setShowCheckoutSheet(false);
      setSuccess(true);
      bumpRidesVersion();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <CustomButton
        title="Confirm Ride"
        className="mt-6"
        onClick={() => {
          setError(null);
          setShowCheckoutSheet(true);
        }}
      />

      {/* Payment Sheet Modal */}
      {showCheckoutSheet && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xl font-bold text-slate-900">
                Complete Payment
              </h3>
              <span className="text-lg font-extrabold text-[#0CC25F] tabular-nums">
                ${Number(amount).toFixed(2)}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Demo card checkout — no real card will be charged.
            </p>

            <form onSubmit={handleConfirmPayment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-[#0286FF] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Expiry
                  </label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-[#0286FF] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    CVC
                  </label>
                  <input
                    type="text"
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-[#0286FF] focus:bg-white"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-600 font-medium">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <CustomButton
                  title="Cancel"
                  bgVariant="outline"
                  textVariant="primary"
                  onClick={() => setShowCheckoutSheet(false)}
                  disabled={submitting}
                />
                <CustomButton
                  type="submit"
                  title={submitting ? "Processing..." : `Pay $${Number(amount).toFixed(2)}`}
                  disabled={submitting}
                />
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Success Modal */}
      {success && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-8 text-center shadow-2xl">
            <img
              src={images.check}
              alt="Booking confirmed"
              className="w-24 h-24 mx-auto mb-5 object-contain"
            />
            <h3 className="text-2xl font-bold text-slate-900">
              Booking placed successfully
            </h3>
            <p className="text-sm text-slate-500 mt-2.5 leading-relaxed">
              Thank you for your booking. Your reservation has been successfully
              placed. Please proceed with your trip.
            </p>
            <CustomButton
              title="Back Home"
              className="mt-6"
              onClick={() => {
                setSuccess(false);
                clearDestination();
                setActiveTab("home");
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
