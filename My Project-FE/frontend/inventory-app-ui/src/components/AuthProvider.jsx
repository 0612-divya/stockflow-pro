import { useReducer, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../config/axios";
import UserContext from "../context/UserContext";

const initialState = {
  user: null,
  isLoggedIn: false,
  serverErrors: "",
   loading: true
};

const userReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        isLoggedIn: true,
        user: action.payload,
        serverErrors: ""
      };

    case "LOGOUT":
      return { ...state, isLoggedIn: false, user: null };

    case "SET_ERRORS":
      return { ...state, serverErrors: action.payload };
    
    case "STOP_LOADING":
      return { ...state, loading: false };

    default:
      return state;
  }
};

export default function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(userReducer, initialState);

  // 🔁 Auto-login
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios
        .get("/users/profile", {
          headers: { Authorization: token }
        })
        .then((res) => {
          dispatch({ type: "LOGIN", payload: res.data });
        })
        .catch(() => {
          localStorage.removeItem("token");
        })
        .finally(() => {
        dispatch({ type: "STOP_LOADING" }); // ⭐ IMPORTANT
      });
    }else{
          dispatch({ type: "STOP_LOADING" }); // ⭐ IMPORTANT

    }
  }, []);

  // ✅ REGISTER
  const handleRegister = async (formData, resetForm) => {
    try {
      await axios.post("/users/register", formData);
      alert("Registered successfully");
      resetForm();
      navigate("/login");
    } catch (err) {
      dispatch({
        type: "SET_ERRORS",
        payload:
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Registration failed"
      });
    }
  };

  // ✅ LOGIN
  const handleLogin = async (formData, resetForm) => {
    try {
      const loginRes = await axios.post("/users/login", formData);
      localStorage.setItem("token", loginRes.data.token);

      const userRes = await axios.get("/users/profile", {
        headers: { Authorization: loginRes.data.token }
      });

      dispatch({ type: "LOGIN", payload: userRes.data });
      resetForm();
      navigate("/dashboard");
    } catch (err) {
      dispatch({
        type: "SET_ERRORS",
        payload: err.response?.data?.error || "Invalid credentials"
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch({ type: "LOGOUT" });
    navigate("/");
  };

  return (
    <UserContext.Provider
      value={{
        ...state,
        handleRegister,
        handleLogin,
        handleLogout
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

