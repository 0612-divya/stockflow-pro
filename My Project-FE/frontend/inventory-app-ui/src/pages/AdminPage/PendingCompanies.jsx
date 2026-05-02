import { useEffect, useContext } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPendingCompanies, approveCompany } from "../../slices/adminSlice";
import UserContext from "../../context/UserContext";

export default function PendingCompanies() {
  const { refreshProfile } = useContext(UserContext);
  const dispatch = useDispatch();

  const { pendingCompanies, loadingPending, loadingApprove, error } = useSelector(
    (state) => state.admin
  );

  useEffect(() => {
    dispatch(fetchPendingCompanies());
  }, [dispatch]);

  if (loadingPending) return <p>Loading pending companies...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
    fontFamily: "Arial, sans-serif",
  };

  const thStyle = {
    border: "1px solid #ccc",
    padding: "10px",
    textAlign: "left",
    backgroundColor: "#007bff",
    color: "white",
  };

  const tdStyle = {
    border: "1px solid #ccc",
    padding: "8px",
  };

  const evenRow = { backgroundColor: "#f9f9f9" };
  const oddRow = { backgroundColor: "#fff" };

  const approveButtonStyle = {
    padding: "6px 12px",
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    transition: "background 0.2s",
  };

  const approveButtonDisabled = {
    ...approveButtonStyle,
    backgroundColor: "#94d3a2",
    cursor: "not-allowed",
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Pending Companies (Admin)</h2>

      {pendingCompanies.length === 0 ? (
        <p>No pending companies</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Company Name</th>
                <th style={thStyle}>Address</th>
                <th style={thStyle}>Description</th>
                <th style={thStyle}>Contact Number</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingCompanies.map((c, idx) => (
                <tr key={c._id} style={idx % 2 === 0 ? evenRow : oddRow}>
                  <td style={tdStyle}>{c.companyName}</td>
                  <td style={tdStyle}>{c.address}</td>
                  <td style={tdStyle}>{c.description}</td>
                  <td style={tdStyle}>{c.contactNumber}</td>
                  <td style={tdStyle}>{c.approved ? "Approved" : "Pending"}</td>
                  <td style={tdStyle}>
                    <button
                      disabled={loadingApprove}
                      style={loadingApprove ? approveButtonDisabled : approveButtonStyle}
                      onClick={async () => {
                        await dispatch(approveCompany(c._id));
                        await refreshProfile();
                      }}
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}