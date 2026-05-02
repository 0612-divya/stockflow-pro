import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createSite, updateSite } from "../../slices/siteSlice";

const SiteForm = ({ editSite, setEditSite }) => {
  const dispatch = useDispatch();

  const { error } = useSelector((state) => state.site);

  const [formData, setFormData] = useState({
    name: "",
    siteCode: "",
    address: "",
    contactPerson: "",
  });

  useEffect(() => {
    if (editSite) {
      setFormData(editSite);
    }
  }, [editSite]);

  const handleChange = (e) => {
    if (e.target.name === "siteCode") {
      setFormData({
        ...formData,
        siteCode: e.target.value
          .toUpperCase()
          .replace(/[^A-Z0-9_-]/g, ""),
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // SUBSCRIPTION LIMIT BLOCK
    if (error && error.includes("Site limit")) {
      alert("You have reached your subscription site limit.");
      return;
    }

    if (!formData.name || !formData.siteCode || !formData.address) {
      alert("Fill required fields");
      return;
    }

    if (editSite) {
      dispatch(updateSite({ id: editSite._id, values: formData }));
      setEditSite(null);
    } else {
      dispatch(createSite(formData));
    }

    setFormData({
      name: "",
      siteCode: "",
      address: "",
      contactPerson: "",
    });
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.title}>{editSite ? "✏️ Edit Site" : "➕ Create Site"}</h3>

      <input
        type="text"
        name="name"
        placeholder="Site Name *"
        value={formData.name}
        onChange={handleChange}
        style={styles.input}
      />

      <input
        type="text"
        name="siteCode"
        placeholder="Site Code *"
        value={formData.siteCode}
        onChange={handleChange}
        style={styles.input}
      />

      <input
        type="text"
        name="address"
        placeholder="Address *"
        value={formData.address}
        onChange={handleChange}
        style={styles.input}
      />

      <input
        type="text"
        name="contactPerson"
        placeholder="Contact Person"
        value={formData.contactPerson}
        onChange={handleChange}
        style={styles.input}
      />

      <button type="submit" style={styles.button}>
        {editSite ? "Update Site" : "Create Site"}
      </button>
    </form>
  );
};

/* ===== STYLES ===== */
const styles = {
  form: {
    maxWidth: "500px",
    margin: "30px auto",
    padding: "25px",
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
  },
  title: {
    textAlign: "center",
    marginBottom: "10px",
    fontSize: "1.5rem",
    fontWeight: "600",
    color: "#1e293b",
  },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "1rem",
  },
  button: {
    padding: "12px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#2563eb",
    color: "white",
    fontSize: "1rem",
    fontWeight: "600",
    cursor: "pointer",
  },
};

export default SiteForm;