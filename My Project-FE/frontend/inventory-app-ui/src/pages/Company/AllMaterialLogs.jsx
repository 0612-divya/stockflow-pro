import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllLogs, clearLogs } from "../../slices/materialLogSlice";

const AllMaterialLogs = () => {
  const dispatch = useDispatch();

  const { logs, loading, error, role, count } = useSelector(
    (state) => state.materialLogs
  );

  useEffect(() => {
    dispatch(getAllLogs());
    return () => {
      dispatch(clearLogs());
    };
  }, [dispatch]);

  const actionColor = (action) => {
    switch (action) {
      case "restock":
        return "#388e3c"; // Green
      case "use":
        return "#d32f2f"; // Red
      case "delete":
        return "#757575"; // Gray
      default:
        return "#1976d2"; // Blue
    }
  };

  if (loading)
    return <p style={{ padding: "20px", fontStyle: "italic" }}>Loading logs...</p>;

  if (error)
    return (
      <p style={{ color: "red", padding: "20px" }}>{error}</p>
    );

  if (role && role !== "company")
    return (
      <p style={{ color: "red", padding: "20px" }}>
        Access restricted to company users only.
      </p>
    );

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>Company Material Logs</h2>
      <p style={totalLogsStyle}><strong>Total Logs:</strong> {count}</p>

      {logs.length === 0 ? (
        <p style={{ fontStyle: "italic" }}>No logs found for your company.</p>
      ) : (
        <div style={tableWrapperStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Material</th>
                <th style={thStyle}>Site</th>
                <th style={thStyle}>Action</th>
                <th style={thStyle}>Quantity</th>
                <th style={thStyle}>User</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, idx) => (
                <tr
                  key={log._id}
                  style={idx % 2 === 0 ? evenRowStyle : oddRowStyle}
                >
                  <td style={tdStyle}>{new Date(log.createdAt).toLocaleString()}</td>
                  <td style={tdStyle}>{log.material?.name || log.materialName || "Unknown"}</td>
                  <td style={tdStyle}>{log.site?.name || "Unassigned"}</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 8px",
                        borderRadius: "12px",
                        backgroundColor: actionColor(log.action) + "33", // light transparent background
                        color: actionColor(log.action),
                        fontWeight: "bold",
                        textTransform: "capitalize",
                        fontSize: "13px",
                      }}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {log.quantity ?? "-"}
                  </td>
                  <td style={tdStyle}>{log.user?.name || "Unknown"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ================= STYLES =================
const containerStyle = {
  padding: "30px",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  backgroundColor: "#f4f6f8",
  minHeight: "100vh",
};

const headerStyle = {
  color: "#1976d2",
  marginBottom: "15px",
  fontSize: "28px",
  fontWeight: "700",
};

const totalLogsStyle = {
  marginBottom: "20px",
  fontSize: "16px",
  color: "#333",
};

const tableWrapperStyle = {
  overflowX: "auto",
  backgroundColor: "#fff",
  padding: "15px",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: "650px",
};

const thStyle = {
  borderBottom: "2px solid #ccc",
  padding: "12px 10px",
  backgroundColor: "#1976d2",
  color: "#fff",
  textAlign: "left",
  fontWeight: "600",
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: "10px 8px",
  color: "#333",
};

const evenRowStyle = {
  backgroundColor: "#fafafa",
};

const oddRowStyle = {
  backgroundColor: "#fff",
};

// ================= EXPORT =================
export default AllMaterialLogs;