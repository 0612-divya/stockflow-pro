import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "../../config/axios";
import { getCompanySites } from "../../slices/siteSlice";
import { fetchUserList } from "../../slices/userSlice";
import { getAllLogs } from "../../slices/materialLogSlice";
import { getMaterials } from "../../slices/materialSlice";

const CompanyDashboard = () => {
  const dispatch = useDispatch();

  const { list: sites } = useSelector((state) => state.site);
  const { userList } = useSelector((state) => state.users);
  const { count: totalLogs } = useSelector((state) => state.materialLogs);
  const { materials = [] } = useSelector((state) => state.material);

  // ================= SUBSCRIPTION STATE =================
  const [subscription, setSubscription] = useState(null);
  const [daysRemaining, setDaysRemaining] = useState(0);

  // ================= FETCH DATA =================
  useEffect(() => {
    dispatch(getCompanySites());
    dispatch(fetchUserList());
    dispatch(getAllLogs());
    dispatch(getMaterials());

    fetchSubscription();
  }, [dispatch]);

  const fetchSubscription = async () => {
    try {
      const res = await axios.get("/subscription/details");
      setSubscription(res.data.subscription);
      setDaysRemaining(res.data.daysRemaining);
    } catch (err) {
      console.log(err);
    }
  };

  // ================= COUNTS =================
  const totalSites = sites?.length || 0;
  const totalUsers = userList?.length || 0;
  const assignedUsers = userList?.filter((user) => user.site)?.length || 0;
  const unassignedUsers = userList?.filter((user) => !user.site)?.length || 0;
  const lowStockMaterials = materials.filter(
    (mat) => mat.quantity <= mat.minStock
  );
  const lowStockCount = lowStockMaterials.length;

  return (
    <div style={containerStyle}>
      <h1 style={headerStyle}>Company Dashboard</h1>

      {/* ================= SUBSCRIPTION STATUS ================= */}

      {subscription && (
        <div style={subscriptionCardStyle}>
          <h2>📦 Subscription Status</h2>

          <p>
            <strong>Plan:</strong> {subscription.plan.toUpperCase()}
          </p>

          <p>
            <strong>Start Date:</strong>{" "}
            {new Date(subscription.startDate).toLocaleDateString()}
          </p>

          <p>
            <strong>End Date:</strong>{" "}
            {new Date(subscription.endDate).toLocaleDateString()}
          </p>

          <p>
            <strong>Days Remaining:</strong> {daysRemaining}
          </p>

          <p>
            <strong>Site Limit:</strong> {subscription.sitesLimit}
          </p>

          {daysRemaining <= 5 && (
            <p style={{ color: "red", fontWeight: "bold" }}>
              ⚠ Subscription expiring soon. Renew now.
            </p>
          )}
        </div>
      )}

      {/* ================= CARDS GRID ================= */}

      <div style={gridStyle}>
        <Card title="Total Sites" value={totalSites} icon="🏢" />
        <Card title="Total Users" value={totalUsers} icon="👥" />
        <Card title="Assigned Users" value={assignedUsers} icon="✅" />
        <Card title="Unassigned Users" value={unassignedUsers} icon="❌" />
        <Card title="Total Logs" value={totalLogs || 0} icon="📋" />
        <Card
          title="Low Stock Materials"
          value={lowStockCount}
          icon="⚠️"
          highlight={lowStockCount > 0}
        />
      </div>

      {/* ================= LOW STOCK LIST ================= */}

      {lowStockCount > 0 && (
        <div style={lowStockContainerStyle}>
          <h2 style={lowStockHeaderStyle}>⚠️ Low Stock Materials</h2>

          <ul style={lowStockListStyle}>
            {lowStockMaterials.map((mat) => (
              <li key={mat._id} style={lowStockItemStyle}>
                {mat.name} — Stock: {mat.quantity} | Min: {mat.minStock}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

// ================= CARD COMPONENT =================

const Card = ({ title, value, icon, highlight }) => (
  <div
    style={{
      ...cardStyle,
      border: highlight ? "2px solid #e53935" : "none",
      background: highlight
        ? "linear-gradient(135deg, #ffebee, #ffcdd2)"
        : "linear-gradient(135deg, #e3f2fd, #bbdefb)",
      color: highlight ? "#b71c1c" : "#0d47a1",
    }}
  >
    <div style={{ fontSize: "28px", marginBottom: "10px" }}>{icon}</div>

    <h3 style={{ margin: 0, fontSize: "16px" }}>{title}</h3>

    <p style={{ fontSize: "26px", fontWeight: "bold", margin: "8px 0 0 0" }}>
      {value}
    </p>
  </div>
);

// ================= STYLES =================

const containerStyle = {
  padding: "30px",
  fontFamily: "Arial, sans-serif",
  background: "#f4f6f8",
  minHeight: "100vh",
};

const headerStyle = {
  color: "#1976d2",
  marginBottom: "25px",
  fontSize: "32px",
  fontWeight: "700",
};

const subscriptionCardStyle = {
  background: "#ffffff",
  padding: "20px",
  borderRadius: "12px",
  marginBottom: "25px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  borderLeft: "5px solid #1976d2",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "20px",
};

const cardStyle = {
  padding: "20px",
  borderRadius: "12px",
  textAlign: "center",
  boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
  transition: "transform 0.2s, box-shadow 0.2s",
};

const lowStockContainerStyle = {
  marginTop: "40px",
  padding: "20px",
  background: "#fff4f4",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const lowStockHeaderStyle = {
  color: "#d32f2f",
  marginBottom: "15px",
};

const lowStockListStyle = {
  listStyle: "none",
  paddingLeft: 0,
};

const lowStockItemStyle = {
  color: "#b71c1c",
  fontWeight: "500",
  padding: "6px 0",
  borderBottom: "1px solid #ffebee",
};

export default CompanyDashboard;