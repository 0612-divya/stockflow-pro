import { useFormik } from "formik";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import UserContext from "../context/UserContext";
import "./Register.css";

export default function Register() {
  const { handleRegister, serverErrors } = useContext(UserContext);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      role: ""
    },
    validate: (values) => {
      const errors = {};
      if (!values.name) errors.name = "Name is required";
      if (!values.email) errors.email = "Email is required";
      if (!values.password) errors.password = "Password is required";
      if (!values.role) errors.role = "Role is required";
      return errors;
    },
    onSubmit: (values, { resetForm }) => {
      handleRegister(values, resetForm);
      navigate("/login");
    }
  });

  return (
    <div className="register-wrapper">
      <div className="register-container">
        <div className="register-header">
          <h2 className="register-title">Create Account</h2>
        </div>

        {serverErrors && <p className="error-text error-banner">{serverErrors}</p>}

        <form onSubmit={formik.handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="name" className="form-label">Full Name</label>
            <input
              id="name"
              name="name"
              placeholder="Enter your full name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-input ${formik.touched.name && formik.errors.name ? "input-error" : ""}`}
            />
            {formik.touched.name && formik.errors.name && (
              <p className="error-text">{formik.errors.name}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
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
              placeholder="Create a strong password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-input ${formik.touched.password && formik.errors.password ? "input-error" : ""}`}
            />
            {formik.touched.password && formik.errors.password && (
              <p className="error-text">{formik.errors.password}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="role" className="form-label">Select Role</label>
            <select
              id="role"
              name="role"
              value={formik.values.role}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`form-input form-select ${formik.touched.role && formik.errors.role ? "input-error" : ""}`}
            >
              <option value="">-- Select Your Role --</option>
              <option value="admin">Administrator</option>
              <option value="company">Company</option>
              <option value="user">User</option>
            </select>
            {formik.touched.role && formik.errors.role && (
              <p className="error-text">{formik.errors.role}</p>
            )}
          </div>

          <button type="submit" className="btn-primary btn-register">Register Account</button>
        </form>

        <div className="register-footer">
          <p className="footer-text">Already have an account? 
            <button 
              type="button" 
              onClick={() => navigate("/login")} 
              className="link-button"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}