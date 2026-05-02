import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchUserList } from "../../slices/userSlice";
import { fetchCompanies } from "../../slices/companySlice";
import { getAllLogs } from "../../slices/materialLogSlice";

const MainDashboard = () => {
  const dispatch = useDispatch();

  // ===== REDUX STATE =====
  const { userList = [] } = useSelector((state) => state.users);
  const { companyList = [] } = useSelector((state) => state.company);
  const { count: totalLogs = 0 } = useSelector((state) => state.materialLogs);

  // ===== FETCH DATA =====
  useEffect(() => {
    dispatch(fetchUserList());
    dispatch(fetchCompanies());
    dispatch(getAllLogs());
  }, [dispatch]);

  // ===== COUNTS =====
  const totalUsers = userList.length;
  const approvedCompanies = companyList.filter((company) => company.approved);
  const pendingCompanies = companyList.filter((company) => !company.approved);

  const totalApproved = approvedCompanies.length;
  const totalPending = pendingCompanies.length;

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.title}>🛠️ Admin Dashboard</h2>

      <div style={styles.grid}>
        <Card title="Total Users" value={totalUsers} />
        <Card title="Approved Companies" value={totalApproved} />
        <Card
          title="Pending Companies"
          value={totalPending}
          highlight={totalPending > 0}
        />
        <Card title="Total Material Logs" value={totalLogs} />
      </div>
    </div>
  );
};

// ===== CARD COMPONENT =====
const Card = ({ title, value, highlight }) => (
  <div
    style={{
      ...styles.card,
      border: highlight ? "2px solid #e74c3c" : "none",
      backgroundColor: highlight ? "#ffe6e6" : "#ffffff",
    }}
  >
    <h3 style={styles.cardTitle}>{title}</h3>
    <p
      style={{
        ...styles.cardValue,
        color: highlight ? "#e74c3c" : "#2c3e50",
      }}
    >
      {value}
    </p>
  </div>
);

// ===== STYLES =====
const styles = {
  wrapper: {
    padding: "30px",
    background: "#f4f6f9",
    minHeight: "100vh",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
    color: "#2c3e50",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "600",
    marginBottom: "20px",
    color: "#1e293b",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px",
    marginTop: "30px",
  },
  card: {
    padding: "30px",
    borderRadius: "12px",
    textAlign: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    backgroundColor: "white",
    cursor: "pointer",
  },
  cardTitle: {
    fontSize: "1.1rem",
    fontWeight: "500",
    marginBottom: "10px",
    color: "#555",
  },
  cardValue: {
    fontSize: "32px",
    fontWeight: "bold",
    marginTop: "10px",
  },
};

export default MainDashboard;
