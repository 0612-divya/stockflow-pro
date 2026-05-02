import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  getMaterials,
  showMaterial,
  updateMaterial,
  restockMaterial,
  useStockMaterial,
  deleteMaterial,
} from "../../slices/materialSlice";

const MaterialList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { materials, selectedMaterial, loading, error } = useSelector(
    (state) => state.material
  );

  const [editingMaterial, setEditingMaterial] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    materialCode: "",
    unit: "",
    quantity: "",
    minStock: "",
    image: null,
  });

  const [restockId, setRestockId] = useState(null);
  const [restockQty, setRestockQty] = useState("");

  const [useStockId, setUseStockId] = useState(null);
  const [useQty, setUseQty] = useState("");

  const [viewToggled, setViewToggled] = useState(false);

  /* ================= FETCH ================= */
  useEffect(() => {
    dispatch(getMaterials());
  }, [dispatch]);

  /* ================= VIEW ================= */
  const handleView = (id) => {
    dispatch(showMaterial(id));
    setViewToggled(true);
  };
  const toggleView = () => setViewToggled(!viewToggled);

  /* ================= EDIT ================= */
  const handleEdit = (mat) => {
    setEditingMaterial(mat);
    setFormData({
      name: mat.name,
      materialCode: mat.materialCode,
      unit: mat.unit,
      quantity: mat.quantity,
      minStock: mat.minStock,
      image: null,
    });
  };
  const handleCancelEdit = () => setEditingMaterial(null);

  const handleChange = (e) => {
    if (e.target.name === "image") {
      setFormData({ ...formData, image: e.target.files[0] });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!editingMaterial) return;

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== "" && formData[key] !== null) data.append(key, formData[key]);
    });

    dispatch(updateMaterial({ materialId: editingMaterial._id, formData: data }));
    setEditingMaterial(null);
  };

  /* ================= RESTOCK ================= */
  const submitRestock = () => {
    if (!restockQty || restockQty <= 0) return alert("Enter valid quantity");

    dispatch(restockMaterial({ materialId: restockId, quantity: Number(restockQty) }));
    setRestockId(null);
    setRestockQty("");
  };
  const handleCancelRestock = () => {
    setRestockId(null);
    setRestockQty("");
  };

  /* ================= USE STOCK ================= */
  const submitUseStock = () => {
    if (!useQty || useQty <= 0) return alert("Enter valid quantity");

    dispatch(useStockMaterial({ materialId: useStockId, quantity: Number(useQty) }));
    setUseStockId(null);
    setUseQty("");
  };
  const handleCancelUseStock = () => {
    setUseStockId(null);
    setUseQty("");
  };

  /* ================= DELETE ================= */
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure?")) return;
    dispatch(deleteMaterial(id));
  };

  /* ================= STYLING ================= */
  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
  };

  const thTdStyle = {
    border: "1px solid #ccc",
    padding: "10px",
    textAlign: "left",
  };

  const formContainerStyle = {
    marginTop: "20px",
    padding: "20px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    background: "#f9f9f9",
    maxWidth: "400px",
  };

  const inputStyle = {
    display: "block",
    width: "100%",
    marginBottom: "10px",
    padding: "8px",
    borderRadius: "4px",
    border: "1px solid #ccc",
  };

  const buttonStyle = {
    padding: "8px 12px",
    borderRadius: "4px",
    border: "none",
    marginRight: "10px",
    cursor: "pointer",
  };

  const cancelButtonStyle = { ...buttonStyle, background: "#ccc", color: "#333" };
  const primaryButtonStyle = { ...buttonStyle, background: "#4CAF50", color: "white" };
  const deleteButtonStyle = { ...buttonStyle, background: "red", color: "white" };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Material List</h2>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thTdStyle}>Material</th>
            <th style={thTdStyle}>Code</th>
            <th style={thTdStyle}>Stock</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>

        <tbody>
          {materials.map((mat) => (
            <tr key={mat._id}>
              <td style={thTdStyle}>
                {mat.image?.url && (
                  <img
                    src={mat.image.url}
                    alt=""
                    width="40"
                    style={{ marginRight: "10px", verticalAlign: "middle" }}
                  />
                )}
                {mat.name}
              </td>
              <td style={thTdStyle}>{mat.materialCode}</td>
              <td style={thTdStyle}>{mat.quantity}</td>
              <td style={thTdStyle}>
                <button style={primaryButtonStyle} onClick={() => handleView(mat._id)}>
                  {viewToggled && selectedMaterial?._id === mat._id ? "Hide" : "View"}
                </button>
                <button
                  style={buttonStyle}
                  onClick={() => navigate(`/materials/${mat._id}/logs`)}
                >
                  Logs
                </button>
                <button style={buttonStyle} onClick={() => handleEdit(mat)}>
                  Edit
                </button>
                <button style={buttonStyle} onClick={() => setRestockId(mat._id)}>
                  Restock
                </button>
                <button style={buttonStyle} onClick={() => setUseStockId(mat._id)}>
                  Use
                </button>
                <button style={deleteButtonStyle} onClick={() => handleDelete(mat._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= EDIT FORM ================= */}
      {editingMaterial && (
        <div style={formContainerStyle}>
          <h3>Edit Material</h3>
          <form onSubmit={handleUpdate}>
            <input
              style={inputStyle}
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Name"
            />
            <input
              style={inputStyle}
              name="materialCode"
              value={formData.materialCode}
              onChange={handleChange}
              placeholder="Code"
            />
            <input
              style={inputStyle}
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              placeholder="Unit"
            />
            <input
              style={inputStyle}
              name="quantity"
              type="number"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="Quantity"
            />
            <input
              style={inputStyle}
              name="minStock"
              type="number"
              value={formData.minStock}
              onChange={handleChange}
              placeholder="Min Stock"
            />
            <input style={inputStyle} name="image" type="file" onChange={handleChange} />
            <button type="submit" style={primaryButtonStyle}>
              Update
            </button>
            <button type="button" style={cancelButtonStyle} onClick={handleCancelEdit}>
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* ================= RESTOCK FORM ================= */}
      {restockId && (
        <div style={formContainerStyle}>
          <h3>Restock Material</h3>
          <input
            style={inputStyle}
            type="number"
            value={restockQty}
            onChange={(e) => setRestockQty(e.target.value)}
            placeholder="Quantity"
          />
          <button style={primaryButtonStyle} onClick={submitRestock}>
            Restock
          </button>
          <button style={cancelButtonStyle} onClick={handleCancelRestock}>
            Cancel
          </button>
        </div>
      )}

      {/* ================= USE STOCK FORM ================= */}
      {useStockId && (
        <div style={formContainerStyle}>
          <h3>Use Material</h3>
          <input
            style={inputStyle}
            type="number"
            value={useQty}
            onChange={(e) => setUseQty(e.target.value)}
            placeholder="Quantity"
          />
          <button style={primaryButtonStyle} onClick={submitUseStock}>
            Use
          </button>
          <button style={cancelButtonStyle} onClick={handleCancelUseStock}>
            Cancel
          </button>
        </div>
      )}

      {/* ================= VIEW DETAILS ================= */}
      {viewToggled && selectedMaterial && (
        <div style={formContainerStyle}>
          <h3>Material Details</h3>
          {selectedMaterial.image?.url && (
            <img
              src={selectedMaterial.image.url}
              alt={selectedMaterial.name}
              style={{ width: "100px", marginBottom: "10px" }}
            />
          )}

          <p><strong>Name:</strong> {selectedMaterial.name}</p>
          <p><strong>Code:</strong> {selectedMaterial.materialCode}</p>
          <p><strong>Unit:</strong> {selectedMaterial.unit}</p>
          <p><strong>Quantity:</strong> {selectedMaterial.quantity}</p>
          <p><strong>Min Stock:</strong> {selectedMaterial.minStock}</p>

          <button style={primaryButtonStyle} onClick={toggleView}>
            {viewToggled ? "Hide" : "View"}
          </button>
        </div>
      )}
    </div>
  );
};


export default MaterialList;


