import { useFormik } from "formik";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import "./Login.css";

export default function Login() {
  const { handleLogin, serverErrors } = useContext(UserContext);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: ""
    },
    validate: (values) => {
      const errors = {};
      if (!values.email) errors.email = "Email is required";
      if (!values.password) errors.password = "Password is required";
      return errors;
    },
    onSubmit: (values, { resetForm }) => {
      handleLogin(values, resetForm);
    }
  });

  return (
    <div className="login-wrapper">
      <div className="login-container">
        <div className="login-header">
          <h2 className="login-title">Welcome Back</h2>
          <p className="login-subtitle">Smart Tracking for Accurate Inventory</p>
        </div>

        {serverErrors && <p className="error-text error-banner">{serverErrors}</p>}

        <form onSubmit={formik.handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-input ${formik.touched.email && formik.errors.email ? "input-error" : ""}`}
            />
            {formik.touched.email && formik.errors.email && (
              <p className="error-text">{formik.errors.email}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-input ${formik.touched.password && formik.errors.password ? "input-error" : ""}`}
            />
            {formik.touched.password && formik.errors.password && (
              <p className="error-text">{formik.errors.password}</p>
            )}
          </div>

          <button type="submit" className="btn-login">Sign In</button>
        </form>

        <div className="login-footer">
          <p className="footer-text">Don't have an account? 
            <button 
              type="button" 
              onClick={() => navigate("/register")} 
              className="link-button"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
