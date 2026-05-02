import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUserProfile,
  updateUserProfile,
  clearProfileError,
  resetProfileSuccess,
} from "../../slices/userSlice";

const UserProfile = () => {
  const dispatch = useDispatch();

  const { profile, loadingProfile, errorProfile, successProfile } =
    useSelector((state) => state.users);

  const [formData, setFormData] = useState({ name: "", email: "" });

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!profile?._id) return;
    dispatch(updateUserProfile({ ...formData, _id: profile._id }));
  };

  useEffect(() => {
    if (successProfile) {
      const timer = setTimeout(() => dispatch(resetProfileSuccess()), 3000);
      return () => clearTimeout(timer);
    }
  }, [successProfile, dispatch]);

  useEffect(() => {
    if (errorProfile) {
      const timer = setTimeout(() => dispatch(clearProfileError()), 5000);
      return () => clearTimeout(timer);
    }
  }, [errorProfile, dispatch]);

  // ---------------- Styling ----------------
  const containerStyle = {
    maxWidth: "650px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: "#333",
  };

  const cardStyle = {
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "25px",
    backgroundColor: "#fafafa",
    boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
    transition: "all 0.3s ease",
  };

  const headingStyle = {
    marginBottom: "15px",
    color: "#007bff",
    fontSize: "20px",
    fontWeight: "600",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "5px",
    fontWeight: "500",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    marginBottom: "15px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "14px",
    transition: "border-color 0.3s",
  };

  const inputFocusStyle = {
    borderColor: "#007bff",
    outline: "none",
  };

  const buttonStyle = {
    padding: "10px 25px",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "500",
    transition: "background-color 0.3s",
  };

  const successMsgStyle = {
    color: "#388e3c",
    marginBottom: "10px",
    fontWeight: "500",
  };

  const errorMsgStyle = {
    color: "#d32f2f",
    marginBottom: "10px",
    fontWeight: "500",
  };

  return (
    <div style={containerStyle}>
      <h2 style={{ textAlign: "center", marginBottom: "30px", color: "#007bff" }}>
        My Profile
      </h2>

      {/* Profile Info */}
      <div style={cardStyle}>
        <h3 style={headingStyle}>Profile Info</h3>
        {loadingProfile && <p>Loading profile...</p>}
        {profile && (
          <div>
            <p>
              <strong>Name:</strong> {profile.name}
            </p>
            <p>
              <strong>Email:</strong> {profile.email}
            </p>
          </div>
        )}
        {!profile && !loadingProfile && <p>No profile data.</p>}
      </div>

      {/* Update Form */}
      <div style={cardStyle}>
        <h3 style={headingStyle}>Edit Profile</h3>
        {successProfile && <p style={successMsgStyle}>Profile updated successfully!</p>}
        {errorProfile && <p style={errorMsgStyle}>{errorProfile}</p>}

        <form onSubmit={handleSubmit}>
          <div>
            <label style={labelStyle}>Name:</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#007bff")}
              onBlur={(e) => (e.target.style.borderColor = "#ccc")}
              placeholder="Enter your name"
            />
          </div>

          <div>
            <label style={labelStyle}>Email:</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = "#007bff")}
              onBlur={(e) => (e.target.style.borderColor = "#ccc")}
              placeholder="Enter your email"
            />
          </div>

          <button
            type="submit"
            style={buttonStyle}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#0056b3")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#007bff")}
          >
            Update Profile
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;