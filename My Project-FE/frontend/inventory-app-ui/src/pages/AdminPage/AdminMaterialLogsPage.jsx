import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllLogs, clearLogs } from "../../slices/materialLogSlice";

const AdminMaterialLogsPage = () => {
  const dispatch = useDispatch();

  const { logs, loading, error, count } = useSelector(
    (state) => state.materialLogs
  );

  useEffect(() => {
    dispatch(getAllLogs());

    return () => {
      dispatch(clearLogs());
    };
  }, [dispatch]);

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
    fontFamily: "Arial, sans-serif",
    fontSize: "14px",
  };

  const thStyle = {
    border: "1px solid #ccc",
    padding: "10px",
    backgroundColor: "#007bff",
    color: "#fff",
    textAlign: "left",
  };

  const tdStyle = {
    border: "1px solid #ccc",
    padding: "8px",
    textAlign: "left",
  };

  const evenRowStyle = { backgroundColor: "#f9f9f9" };
  const oddRowStyle = { backgroundColor: "#fff" };

  return (
    <div style={{ padding: "20px" }}>
      <h2> All Material Logs</h2>
      <p>
        <strong>Total Logs:</strong> {count}
      </p>

      {loading && <p>Loading logs...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {!loading && logs.length === 0 && <p>No logs found</p>}

      {!loading && logs.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Material</th>
                <th style={thStyle}>Site</th>
                <th style={thStyle}>Company</th>
                <th style={thStyle}>Action</th>
                <th style={thStyle}>Qty</th>
                <th style={thStyle}>Previous</th>
                <th style={thStyle}>New</th>
                <th style={thStyle}>User</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, idx) => (
                <tr
                  key={log._id}
                  style={idx % 2 === 0 ? evenRowStyle : oddRowStyle}
                >
                  <td style={tdStyle}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>

                  <td style={tdStyle}>
                    {log.material?.name || log.materialName || "Unknown"}
                  </td>

                  <td style={tdStyle}>{log.site?.name || "-"}</td>

<td style={tdStyle}>
  {log.company?.companyName || log.companyName || "Deleted Company"}
</td>
                  <td
                    style={{
                      ...tdStyle,
                      fontWeight: "bold",
                      color:
                        log.action === "restock"
                          ? "#388e3c"
                          : log.action === "use"
                          ? "#d32f2f"
                          : log.action === "delete"
                          ? "#757575"
                          : "#1976d2",
                      textTransform: "capitalize",
                    }}
                  >
                    {log.action}
                  </td>

                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {log.quantity ?? "-"}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {log.previousStock ?? "-"}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {log.newStock ?? "-"}
                  </td>

                  <td style={tdStyle}>{log.user?.name || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminMaterialLogsPage;