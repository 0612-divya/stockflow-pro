import { useFormik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { createCompany } from "../../slices/companySlice";

export default function CreateCompany() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.company);

  const formik = useFormik({
    initialValues: {
      companyName: "",
      description: "",
      registrationNumber: "",
      address: "",
      contactNumber: "",
    },
    onSubmit: async (values, { resetForm }) => {
      const res = await dispatch(createCompany(values));

      if (res.meta.requestStatus === "fulfilled") {
        alert("Company created successfully!");
        resetForm();
      }
    },
  });

  return (
    <div style={formContainerStyle}>
      <h2 style={headerStyle}>Create Company</h2>

      <form onSubmit={formik.handleSubmit} style={formStyle}>
        <input
          name="companyName"
          placeholder="Company Name"
          onChange={formik.handleChange}
          value={formik.values.companyName}
          style={inputStyle}
        />

        <input
          name="registrationNumber"
          placeholder="Registration Number"
          onChange={formik.handleChange}
          value={formik.values.registrationNumber}
          style={inputStyle}
        />

        <input
          name="address"
          placeholder="Address"
          onChange={formik.handleChange}
          value={formik.values.address}
          style={inputStyle}
        />

        <input
          name="contactNumber"
          placeholder="Contact Number"
          onChange={formik.handleChange}
          value={formik.values.contactNumber}
          style={inputStyle}
        />

        <textarea
          name="description"
          placeholder="Description"
          onChange={formik.handleChange}
          value={formik.values.description}
          style={textareaStyle}
        />

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Creating..." : "Create Company"}
        </button>

        {error && <p style={errorStyle}>{error}</p>}
      </form>
    </div>
  );
}

// ================= STYLES =================

const formContainerStyle = {
  maxWidth: "500px",
  margin: "50px auto",
  padding: "30px",
  backgroundColor: "#f9f9f9",
  borderRadius: "12px",
  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
};

const headerStyle = {
  textAlign: "center",
  color: "#1976d2",
  marginBottom: "25px",
  fontSize: "26px",
  fontWeight: "700",
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const inputStyle = {
  padding: "12px 15px",
  fontSize: "15px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  outline: "none",
};

const textareaStyle = {
  padding: "12px 15px",
  fontSize: "15px",
  borderRadius: "8px",
  border: "1px solid #ccc",
  outline: "none",
  minHeight: "100px",
  resize: "vertical",
};

const buttonStyle = {
  padding: "12px",
  fontSize: "16px",
  fontWeight: "600",
  borderRadius: "8px",
  border: "none",
  cursor: "pointer",
  backgroundColor: "#1976d2",
  color: "#fff",
};

const errorStyle = {
  color: "red",
  fontWeight: "600",
  textAlign: "center",
  marginTop: "10px",
};