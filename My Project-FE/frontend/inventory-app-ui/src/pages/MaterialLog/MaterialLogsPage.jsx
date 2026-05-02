import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { getAllLogs, clearLogs } from "../../slices/materialLogSlice";

const MaterialLogsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { logs, loading, error } = useSelector((state) => state.materialLogs);

  useEffect(() => {
    dispatch(getAllLogs());
    return () => {
      dispatch(clearLogs());
    };
  }, [dispatch]);

  const materialLogs = useMemo(() => {
    if (!id) return [];
    return logs.filter((log) => log.material?._id === id);
  }, [logs, id]);

  const getActionColor = (action) => {
    switch (action) {
      case "restock":
        return "#2ecc71"; // green
      case "use":
        return "#e74c3c"; // red
      case "update":
        return "#3498db"; // blue
      case "add":
        return "#9b59b6"; // purple
      default:
        return "#333"; // dark gray
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Material Logs</h2>
        <button style={styles.backBtn} onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      {loading && <p style={styles.loading}>Loading logs...</p>}
      {error && <p style={styles.error}>{error}</p>}

      {!loading && materialLogs.length === 0 && (
        <div style={styles.empty}>No logs found for this material.</div>
      )}

      {!loading && materialLogs.length > 0 && (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Action</th>
                <th style={styles.th}>Qty</th>
                <th style={styles.th}>Stock Change</th>
                <th style={styles.th}>User</th>
              </tr>
            </thead>
            <tbody>
              {materialLogs.map((log) => (
                <tr key={log._id} style={styles.tr}>
                  <td style={styles.td}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td
                    style={{
                      ...styles.td,
                      ...styles.action,
                      color: getActionColor(log.action),
                    }}
                  >
                    {log.action}
                  </td>
                  <td style={styles.td}>{log.quantity || "-"}</td>
                  <td style={styles.td}>
                    {log.previousStock || "-"} → {log.newStock || "-"}
                  </td>
                  <td style={styles.td}>{log.user?.name || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: "30px",
    maxWidth: "1100px",
    margin: "0 auto",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
    color: "#333",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: "600",
    color: "#2c3e50",
  },
  backBtn: {
    padding: "8px 14px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "#444",
    color: "white",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
  loading: {
    fontStyle: "italic",
    color: "#555",
  },
  backBtnHover: {
    backgroundColor: "#222",
  },
  tableWrapper: {
    overflowX: "auto",
    boxShadow: "0 3px 10px rgba(0,0,0,0.1)",
    borderRadius: "8px",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: "white",
  },
  th: {
    padding: "12px 16px",
    backgroundColor: "#f4f4f4",
    fontWeight: "bold",
    color: "#555",
    borderBottom: "2px solid #ddd",
    textAlign: "left",
  },
  td: {
    padding: "12px 16px",
    borderBottom: "1px solid #eee",
    textAlign: "left",
  },
  tr: {
    transition: "background-color 0.2s ease",
  },
  action: {
    fontWeight: "bold",
    textTransform: "capitalize",
  },
  error: {
    color: "#e74c3c",
    fontWeight: "bold",
  },
  empty: {
    padding: "20px",
    textAlign: "center",
    backgroundColor: "#f9f9f9",
    borderRadius: "8px",
    fontSize: "1.1rem",
    color: "#666",
  },
};

export default MaterialLogsPage;
