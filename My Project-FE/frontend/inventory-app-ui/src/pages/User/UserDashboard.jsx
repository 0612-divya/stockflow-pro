import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getMaterials } from "../../slices/materialSlice";

const UserDashboard = () => {
  const dispatch = useDispatch();
  const { materials, loading } = useSelector((state) => state.material);

  useEffect(() => {
    dispatch(getMaterials());
  }, [dispatch]);

  const totalMaterials = materials.length;

  const lowStockItems = materials.filter(
    (mat) => mat.quantity <= mat.minStock
  );

  const totalQuantity = materials.reduce(
    (acc, mat) => acc + Number(mat.quantity),
    0
  );

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.title}>📊 User Dashboard</h2>

      {/* ===== STATS CARDS ===== */}
      <div style={styles.cardContainer}>
        <div style={styles.card}>
          <h4 style={styles.cardTitle}>Total Materials</h4>
          <p style={styles.number}>{totalMaterials}</p>
        </div>

        <div style={styles.card}>
          <h4 style={styles.cardTitle}>Low Stock Items</h4>
          <p style={{ ...styles.number, color: "#e74c3c" }}>
            {lowStockItems.length}
          </p>
        </div>

        <div style={styles.card}>
          <h4 style={styles.cardTitle}>Total Quantity</h4>
          <p style={styles.number}>{totalQuantity}</p>
        </div>
      </div>

      {/* ===== LOW STOCK SECTION ===== */}
      <div style={styles.tableCard}>
        <h3 style={styles.sectionTitle}>⚠️ Low Stock Alerts</h3>

        {loading ? (
          <p style={styles.loading}>Loading...</p>
        ) : materials.length === 0 ? (
          <p style={styles.info}>
            No materials created yet. Please create materials.
          </p>
        ) : lowStockItems.length === 0 ? (
          <p style={styles.success}>All materials are in good stock ✅</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Material</th>
                <th style={styles.th}>Code</th>
                <th style={styles.th}>Stock</th>
                <th style={styles.th}>Min Required</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.map((mat) => (
                <tr key={mat._id} style={styles.tr}>
                  <td style={styles.td}>{mat.name}</td>
                  <td style={styles.td}>{mat.materialCode}</td>
                  <td
                    style={{
                      ...styles.td,
                      color: "#e74c3c",
                      fontWeight: "bold",
                    }}
                  >
                    {mat.quantity}
                  </td>
                  <td style={styles.td}>{mat.minStock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

/* ===== STYLES ===== */

const styles = {
  wrapper: {
    padding: "30px",
    background: "#f4f6f9",
    minHeight: "100vh",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
    color: "#2c3e50",
  },
  title: {
    marginBottom: "20px",
    fontSize: "2rem",
    fontWeight: "600",
    color: "#1e293b",
  },
  cardContainer: {
    display: "flex",
    gap: "20px",
    marginBottom: "30px",
  },
  card: {
    flex: 1,
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    textAlign: "center",
  },
  cardTitle: {
    fontSize: "1rem",
    color: "#555",
    marginBottom: "10px",
  },
  number: {
    fontSize: "32px",
    fontWeight: "bold",
    marginTop: "10px",
    color: "#2c3e50",
  },
  tableCard: {
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  sectionTitle: {
    marginBottom: "15px",
    fontSize: "1.4rem",
    fontWeight: "600",
    color: "#1e293b",
  },
  loading: {
    fontStyle: "italic",
    color: "#555",
  },
  success: {
    color: "#2ecc71",
    fontWeight: "500",
  },
  info: {
    color: "#3498db",
    fontWeight: "500",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "10px",
  },
  th: {
    background: "#1e293b",
    color: "white",
    padding: "12px",
    textAlign: "left",
    fontWeight: "600",
    fontSize: "0.95rem",
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #ddd",
    fontSize: "0.95rem",
  },
  tr: {
    background: "#fee2e2",
  },
};

export default UserDashboard;