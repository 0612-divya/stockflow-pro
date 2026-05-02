import React, { useState, useEffect } from "react";
import axios from "../../config/axios";

// helper to dynamically load the Razorpay checkout script if it's not already present
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const SubscriptionButton = ({ planType, onSuccess, existingOrder }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // if parent passes an existing pending order, open checkout automatically
  useEffect(() => {
    if (existingOrder && existingOrder.orderId) {
      openCheckout(existingOrder);
    }
  }, [existingOrder]);

  // reusable function that actually opens the Razorpay window
  const openCheckout = ({ orderId, amount, currency }) => {
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      // this is a config issue, show user-friendly message and guidance
      console.warn("VITE_RAZORPAY_KEY_ID not set", import.meta.env);
      setError(
        "Payment configuration error: missing Razorpay key. " +
          "Please create a .env file at the frontend root with `VITE_RAZORPAY_KEY_ID=rzp_test_xxx` " +
          "and restart the dev server."
      );
      return;
    }

    const options = {
      key: razorpayKey,
      amount,
      currency,
      order_id: orderId,
      name: "Inventory SaaS",
      description: `${planType} Subscription`,
      handler: async (response) => {
        try {
          await axios.post("/subscription/verify-payment", {
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          if (onSuccess) onSuccess();
    window.location.href = "/dashboard";

        } catch (err) {
          console.error("verify error", err);
          setError("Payment verification failed. Please try again.");
        }
      },
      theme: { color: "#3399cc" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleSubscribe = async () => {
    setError("");
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Unable to load payment gateway. Please check your connection.");
      }

      // guard against missing key as early as possible
      if (!import.meta.env.VITE_RAZORPAY_KEY_ID) {
        throw new Error("Missing Razorpay key");
      }

      // 1. create order on backend
      const res = await axios.post("/subscription/create-order", { planType });
      const { orderId, amount, currency } = res.data;

      openCheckout({ orderId, amount, currency });
    } catch (err) {
      console.error(err);

      // if a pending order already exists, resume checkout
      if (err.response?.data?.orderId) {
        const { orderId, amount, currency } = err.response.data;
        openCheckout({ orderId, amount, currency });
        return;
      }

      setError(
        err.message === "Missing Razorpay key"
          ? "Payment configuration error: missing API key."
          : err.response?.data?.error ||
              "Oops something went wrong. Payment failed, please retry. (Secured by Razorpay)"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <p className="error" style={{ color: "red" }}>{error}</p>}
      <button
        onClick={handleSubscribe}
        disabled={loading}
        style={{
          padding: "12px 25px",
          margin: "10px",
          background: "#3399cc",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {loading ? "Processing..." : `Subscribe ${planType}`}
      </button>
      <p style={{ fontSize: "0.8rem", marginTop: "5px" }}>
        Secure payment powered by Razorpay
      </p>
    </>
  );
};

export default SubscriptionButton;