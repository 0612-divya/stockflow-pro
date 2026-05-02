import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createMaterial } from "../../slices/materialSlice";

const CreateMaterial = ({ onCancel }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.material);

  const [form, setForm] = useState({
    name: "",
    materialCode: "",
    unit: "",
    quantity: "",
    minStock: "",
    image: null,
  });

  const handleChange = (e) => {
    if (e.target.name === "image") {
      setForm({ ...form, image: e.target.files[0] });
    } else {
      setForm({ ...form, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = new FormData();
    data.append("name", form.name);
    data.append("materialCode", form.materialCode);
    data.append("unit", form.unit);
    data.append("quantity", Number(form.quantity));
    data.append("minStock", Number(form.minStock));

    if (form.image) data.append("image", form.image);

    dispatch(createMaterial(data))
      .unwrap()
      .then(() => {
        alert("Material created successfully!");
        setForm({
          name: "",
          materialCode: "",
          unit: "",
          quantity: "",
          minStock: "",
          image: null,
        });
        if (onCancel) onCancel(); 
      })
      .catch((err) => {
        console.error("Creation failed:", err);
      });
  };

  /* ================= STYLING ================= */
  const formContainerStyle = {
    maxWidth: "450px",
    margin: "20px auto",
    padding: "20px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    background: "#f9f9f9",
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    marginBottom: "15px",
    padding: "10px",
    borderRadius: "4px",
    border: "1px solid #ccc",
  };

  const buttonStyle = {
    padding: "10px 16px",
    borderRadius: "4px",
    border: "none",
    cursor: "pointer",
  };

  const primaryButtonStyle = { ...buttonStyle, background: "#4CAF50", color: "white" };
  const cancelButtonStyle = { ...buttonStyle, background: "#ccc", color: "#333", marginLeft: "10px" };

  return (
    <div style={formContainerStyle}>
      <h2>Create Material</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input
          style={inputStyle}
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          style={inputStyle}
          name="materialCode"
          placeholder="Material Code"
          value={form.materialCode}
          onChange={handleChange}
          required
        />

        <input
          style={inputStyle}
          name="unit"
          placeholder="Unit"
          value={form.unit}
          onChange={handleChange}
          required
        />

        <input
          style={inputStyle}
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={form.quantity}
          onChange={handleChange}
          required
        />

        <input
          style={inputStyle}
          type="number"
          name="minStock"
          placeholder="Min Stock"
          value={form.minStock}
          onChange={handleChange}
          required
        />

        <input
          style={inputStyle}
          type="file"
          name="image"
          onChange={handleChange}
        />

        <button type="submit" style={primaryButtonStyle} disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </button>
        <button type="button" style={cancelButtonStyle} onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
};

export default CreateMaterial;