import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateCompany, fetchCompanyProfile } from "../../slices/companySlice";
import { useFormik } from "formik";

export default function CompanyProfile() {
  const dispatch = useDispatch();
  const { profile, loading } = useSelector((state) => state.company);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    dispatch(fetchCompanyProfile());
  }, [dispatch]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      companyName: profile?.companyName || "",
      registrationNumber: profile?.registrationNumber || "",
      address: profile?.address || "",
      contactNumber: profile?.contactNumber || "",
      description: profile?.description || "",
    },
    onSubmit: async (values) => {
      await dispatch(updateCompany({ id: profile._id, values }));
      setEditMode(false);
    },
  });

  if (loading)
    return <p style={{ padding: "20px", fontStyle: "italic" }}>Loading...</p>;
  if (!profile)
    return <p style={{ padding: "20px", color: "red" }}>No company found</p>;

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>Company Profile</h2>

      {!editMode ? (
        <div style={cardStyle}>
          <p><b>Name:</b> {profile.companyName}</p>
          <p><b>Reg No:</b> {profile.registrationNumber}</p>
          <p><b>Address:</b> {profile.address}</p>
          <p><b>Contact:</b> {profile.contactNumber}</p>
          <p><b>Status:</b> <span style={{ color: profile.approved ? "green" : "orange" }}>
            {profile.approved ? "Approved" : "Pending"}
          </span></p>
          <p><b>Description:</b> {profile.description}</p>

          <button style={editButtonStyle} onClick={() => setEditMode(true)}>
            Edit Profile
          </button>
        </div>
      ) : (
        <form style={formStyle} onSubmit={formik.handleSubmit}>
          <label>Company Name</label>
          <input type="text" {...formik.getFieldProps("companyName")} style={inputStyle} />

          <label>Registration Number</label>
          <input type="text" {...formik.getFieldProps("registrationNumber")} style={inputStyle} />

          <label>Address</label>
          <input type="text" {...formik.getFieldProps("address")} style={inputStyle} />

          <label>Contact Number</label>
          <input type="text" {...formik.getFieldProps("contactNumber")} style={inputStyle} />

          <label>Description</label>
          <textarea {...formik.getFieldProps("description")} style={textareaStyle} />

          <div style={{ marginTop: "15px" }}>
            <button type="submit" style={saveButtonStyle}>Save</button>
            <button type="button" style={cancelButtonStyle} onClick={() => setEditMode(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

// ================= STYLES =================
const containerStyle = {
  padding: "30px",
  maxWidth: "700px",
  margin: "0 auto",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  backgroundColor: "#f9f9f9",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const headerStyle = {
  color: "#1976d2",
  marginBottom: "20px",
  fontSize: "28px",
  fontWeight: "700",
};

const cardStyle = {
  backgroundColor: "#fff",
  padding: "20px",
  borderRadius: "10px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  lineHeight: "1.7",
};

const formStyle = {
  backgroundColor: "#fff",
  padding: "20px",
  borderRadius: "10px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  display: "flex",
  flexDirection: "column",
  gap: "10px",
};

const inputStyle = {
  padding: "10px",
  borderRadius: "6px",
  border: "1px solid #ccc",
  width: "100%",
  fontSize: "14px",
};

const textareaStyle = {
  ...inputStyle,
  minHeight: "80px",
  resize: "vertical",
};

const editButtonStyle = {
  marginTop: "15px",
  padding: "10px 20px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#1976d2",
  color: "#fff",
  cursor: "pointer",
};

const saveButtonStyle = {
  padding: "10px 20px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#4CAF50",
  color: "#fff",
  cursor: "pointer",
  marginRight: "10px",
};

const cancelButtonStyle = {
  padding: "10px 20px",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#f44336",
  color: "#fff",
  cursor: "pointer",
};

