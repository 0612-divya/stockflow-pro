import React,{ useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCompanies, deleteCompany } from "../../slices/companySlice";

export default function CompanyList() {
  const dispatch = useDispatch();
  const { companyList, loadingCompanies } = useSelector((state) => state.company);

  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    dispatch(fetchCompanies());
  }, [dispatch]);

  const handleView = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this company?")) return;

    await dispatch(deleteCompany(id));
    dispatch(fetchCompanies());
    if (expandedId === id) setExpandedId(null);
  };

  /* ================= STYLING ================= */
  const containerStyle = {
    padding: "20px",
    maxWidth: "900px",
    margin: "0 auto",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: "#333",
  };

  const headingStyle = {
    fontSize: "24px",
    color: "#007bff",
    marginBottom: "20px",
    textAlign: "center",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    borderRadius: "8px",
    overflow: "hidden",
    minWidth: "600px",
  };

  const thStyle = {
    backgroundColor: "#007bff",
    color: "#fff",
    padding: "12px 15px",
    textAlign: "left",
    fontWeight: "600",
  };

  const tdStyle = {
    padding: "10px 15px",
    borderBottom: "1px solid #ddd",
    verticalAlign: "top",
  };

  const trHoverStyle = {
    backgroundColor: "#f9f9f9",
  };

  const viewButtonStyle = {
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "500",
  };

  const deleteButtonStyle = {
    backgroundColor: "#d32f2f",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "500",
    marginLeft: "10px",
  };

  const expandedRowStyle = {
    backgroundColor: "#f4f4f4",
    padding: "15px",
    borderRadius: "5px",
  };

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>Company List </h2>

      {loadingCompanies && <p>Loading companies...</p>}

      <div style={{ overflowX: "auto" }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Company Name</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>

          <tbody>
            {companyList.length === 0 && (
              <tr>
                <td colSpan="2" align="center" style={{ padding: "15px" }}>
                  No companies found
                </td>
              </tr>
            )}

            {companyList.map((company, idx) => (
              <React.Fragment key={company._id}>
                {/* Main Row */}
                <tr
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#fff" : "#f9f9f9",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e8f0fe")}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#fff" : "#f9f9f9")
                  }
                >
                  <td style={tdStyle}>{company.companyName}</td>
                  <td style={tdStyle}>
                    <button style={viewButtonStyle} onClick={() => handleView(company._id)}>
                      {expandedId === company._id ? "Hide" : "View"}
                    </button>
                    <button style={deleteButtonStyle} onClick={() => handleDelete(company._id)}>
                      Delete
                    </button>
                  </td>
                </tr>

                {/* Expanded Details Row */}
                {expandedId === company._id && (
                  <tr>
                    <td colSpan="2" style={{ padding: "10px" }}>
                      <div style={expandedRowStyle}>
                        <p><strong>Address:</strong> {company.address}</p>
                        <p><strong>Description:</strong> {company.description}</p>
                        <p><strong>Contact Number:</strong> {company.contactNumber}</p>
                        <p><strong>Approved:</strong> {company.approved ? "Yes" : "No"}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}