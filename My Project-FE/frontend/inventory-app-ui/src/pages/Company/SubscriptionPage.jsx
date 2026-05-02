import React, { useState, useEffect } from "react";
import axios from "../../config/axios";
import SubscriptionButton from "./SubscriptionButton";

function SubscriptionPage() {
  const [subscription, setSubscription] = useState(null);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch subscription details
  const fetchSubscription = async () => {
    try {
      const res = await axios.get("/subscription/details");

      setSubscription(res.data.subscription);

      if (res.data.pending) {
        setPendingOrder(res.data.pending);
      } else {
        setPendingOrder(null);
      }

    } catch (err) {
      console.error(err);
      setSubscription(null);
      setPendingOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  // Calculate remaining days
  const daysRemaining = subscription
    ? Math.ceil(
        (new Date(subscription.endDate) - new Date()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  return (
    <div
      style={{
        padding: "40px",
        textAlign: "center",
        fontFamily: "Arial"
      }}
    >
      <h1>Choose a Subscription Plan</h1>
      <p>Your company must subscribe to access the system</p>

      {/* Subscription Status */}

      {loading ? (
        <p>Loading subscription info...</p>
      ) : subscription ? (
        <div style={{ marginBottom: "30px", color: "green" }}>
          <h3>Active Subscription: {subscription.plan.toUpperCase()}</h3>

          <p>
            Valid from{" "}
            {new Date(subscription.startDate).toLocaleDateString()} to{" "}
            {new Date(subscription.endDate).toLocaleDateString()}
          </p>

          <p>Days Remaining: {daysRemaining > 0 ? daysRemaining : 0}</p>

          <p>Site Limit: {subscription.sitesLimit}</p>
        </div>
      ) : (
        <div style={{ marginBottom: "30px", color: "red" }}>
          <h3>No Active Subscription</h3>
        </div>
      )}

      {/* Pending Payment Message */}

      {pendingOrder && (
        <div style={{ marginBottom: "20px", color: "orange" }}>
          <strong>Pending payment for {pendingOrder.plan} plan.</strong>
        </div>
      )}

      {/* Plans */}

      <div
        style={{
          marginTop: "40px",
          display: "flex",
          justifyContent: "center",
          gap: "20px"
        }}
      >
        {/* Basic Plan */}

        <div
          style={{
            border: "1px solid #ccc",
            padding: "20px",
            borderRadius: "10px",
            width: "200px"
          }}
        >
          <h3>Basic</h3>
          <p>₹5000 / month</p>
          <p>1 Site Limit</p>

          <SubscriptionButton
            planType="basic"
            onSuccess={fetchSubscription}
            existingOrder={
              pendingOrder && pendingOrder.plan === "basic"
                ? pendingOrder
                : null
            }
          />
        </div>

        {/* Professional Plan */}

        <div
          style={{
            border: "1px solid #ccc",
            padding: "20px",
            borderRadius: "10px",
            width: "200px"
          }}
        >
          <h3>Professional</h3>
          <p>₹15000 / 3 months</p>
          <p>5 Sites Limit</p>

          <SubscriptionButton
            planType="professional"
            onSuccess={fetchSubscription}
            existingOrder={
              pendingOrder && pendingOrder.plan === "professional"
                ? pendingOrder
                : null
            }
          />
        </div>

        {/* Enterprise Plan */}

        <div
          style={{
            border: "1px solid #ccc",
            padding: "20px",
            borderRadius: "10px",
            width: "200px"
          }}
        >
          <h3>Enterprise</h3>
          <p>₹50000 / year</p>
          <p>Unlimited Sites</p>

          <SubscriptionButton
            planType="enterprise"
            onSuccess={fetchSubscription}
            existingOrder={
              pendingOrder && pendingOrder.plan === "enterprise"
                ? pendingOrder
                : null
            }
          />
        </div>
      </div>
    </div>
  );
}

export default SubscriptionPage;