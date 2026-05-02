import { Link, Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import UserContext from "./context/UserContext";
import "./App.css";
import Register from "./pages/Register";
import Login from "./pages/Login";

/* USER */
import UserProfile from "./pages/User/UserProfile";
import MaterialList from "./pages/User/MaterialList";
import CreateMaterial from "./pages/User/CreateMaterial";
import MaterialLogsPage from "./pages/MaterialLog/MaterialLogsPage";
import UserDashboard from "./pages/User/UserDashboard";

/* ADMIN */
import UsersList from "./pages/AdminPage/UsersList";
import CompanyList from "./pages/AdminPage/CompanyList";
import PendingCompanies from "./pages/AdminPage/PendingCompanies";
import AdminMaterialLogsPage from "./pages/AdminPage/AdminMaterialLogsPage";
import MainDashboard from "./pages/AdminPage/MainDashboard";

/* COMPANY */
import CompanyProfile from "./pages/Company/CompanyProfile";
import CreateCompany from "./pages/Company/CreateCompany";
import UserList from "./pages/Company/UserList";
import SiteList from "./pages/Company/SiteList";
import AllMaterialLogs from "./pages/Company/AllMaterialLogs";
import CompanyDashboard from "./pages/Company/CompanyDashboard";
import SubscriptionPage from "./pages/Company/SubscriptionPage";

export default function App() {
  const { isLoggedIn, handleLogout, user,loading } = useContext(UserContext);

  if (loading) return <div>Loading...</div>; 
  return (
    <>
      {/* ================= NAVBAR ================= */}
      <nav className="navbar">
        <h2 className="logo">Material</h2>

        <div className="nav-links">
          {isLoggedIn ? (
            <>
              {/* ================= USER ================= */}
              {user?.role === "user" && (
                <>
                  {user?.site && <Link to="/dashboard">Dashboard</Link>}
                  <Link to="/user/profile">My Profile</Link>

                  {user?.site ? (
                    <>
                      <Link to="/material/list">View Materials</Link>
                      <Link to="/material/create">Create Material</Link>
                    </>
                  ) : (
                    <span style={{ color: "red", marginLeft: "10px" }}>
                      Waiting for Site Assignment
                    </span>
                  )}
                </>
              )}

              {/* ================= ADMIN ================= */}
              {user?.role === "admin" && (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/dashboard/users">Users</Link>
                  <Link to="/dashboard/companies">Companies</Link>
                  <Link to="/dashboard/companies/pending">
                    Pending Companies
                  </Link>
                  <Link to="/admin/material-logs">Material Logs</Link>
                </>
              )}

              {/* ================= COMPANY ================= */}
              {user?.role === "company" && (
                <>
                 {!user?.company?.approved ? (
  <>
    <Link to="/company/create">Create Company</Link>
    <Link to="/company/profile">Company Profile</Link>

    <span style={{ color: "red", marginLeft: "10px" }}>
      Waiting for Admin Approval
    </span>
  </>
) : !user?.company?.subscribed ? (
  <>
    <Link to="/company/profile">Company Profile</Link>

    <span style={{ color: "orange", marginLeft: "10px" }}>
      Please Subscribe to Continue
    </span>

    <Link to="/subscription">Subscription</Link>
  </>
) : (
  <>
    <Link to="/dashboard">Dashboard</Link>
    <Link to="/company/profile">Company Profile</Link>
    <Link to="/user/list">View Users</Link>
    <Link to="/site/list">Manage Sites</Link>
    <Link to="/company/logs">All Material Logs</Link>
  </>
)}
                </>
              )}

              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/register">Register</Link>
              <Link to="/login">Login</Link>
            </>
          )}
        </div>
      </nav>

      {/* ================= ROUTES ================= */}
      <Routes>
        {/* ---------- PUBLIC ---------- */}
        <Route
          path="/"
          element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login/>}
        />

        <Route
          path="/login"
          element={isLoggedIn ? <Navigate to="/dashboard" /> : <Login />}
        />

        <Route
          path="/register"
          element={isLoggedIn ? <Navigate to="/dashboard" /> : <Register />}
        />

        {/* ---------- DASHBOARD ---------- */}
      <Route
  path="/dashboard"
  element={
    !isLoggedIn ? (
      <Navigate to="/login" />
    ) : user?.role === "admin" ? (
      <MainDashboard />
    ) : user?.role === "company" ? (
  !user?.company ? (
    <Navigate to="/company/create" />
  ) : !user?.company?.approved ? (
    <Navigate to="/company/profile" />
  ) : !user?.company?.subscribed ? (
    <Navigate to="/subscription" />
  ) : (
    <CompanyDashboard />
  )
) : user?.role === "user" ? (
      user?.site ? (
        <UserDashboard />
      ) : (
        <Navigate to="/user/profile" />
      )
    ) : (
      <Navigate to="/" />
    )
  }
/>
        {/* ---------- USER ROUTES ---------- */}
        <Route
          path="/user/profile"
          element={
            isLoggedIn && user?.role === "user" ? (
              <UserProfile />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/material/list"
          element={
            isLoggedIn && user?.role === "user" && user?.site ? (
              <MaterialList />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/material/create"
          element={
            isLoggedIn && user?.role === "user" && user?.site ? (
              <CreateMaterial />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/materials/:id/logs"
          element={isLoggedIn ? <MaterialLogsPage /> : <Navigate to="/login" />}
        />

        {/* ---------- ADMIN ROUTES ---------- */}
        <Route
          path="/dashboard/users"
          element={
            isLoggedIn && user?.role === "admin" ? (
              <UsersList />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/dashboard/companies"
          element={
            isLoggedIn && user?.role === "admin" ? (
              <CompanyList />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/dashboard/companies/pending"
          element={
            isLoggedIn && user?.role === "admin" ? (
              <PendingCompanies />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/admin/material-logs"
          element={
            isLoggedIn && user?.role === "admin" ? (
              <AdminMaterialLogsPage />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        {/* ---------- COMPANY ROUTES ---------- */}
        <Route
          path="/company/create"
          element={
            isLoggedIn && user?.role === "company" ? (
              <CreateCompany />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/company/profile"
          element={
            isLoggedIn && user?.role === "company" ? (
              <CompanyProfile />
            ) : (
              <Navigate to="/dashboard" />
            )
          }
        />

        <Route
          path="/user/list"
          element={
            isLoggedIn &&
            user?.role === "company" &&
            user?.company?.approved ? (
              <UserList />
            ) : (
              <Navigate to="/company/profile" />
            )
          }
        />

        <Route
          path="/site/list"
          element={
            isLoggedIn &&
            user?.role === "company" &&
            user?.company?.approved ? (
              <SiteList />
            ) : (
              <Navigate to="/company/profile" />
            )
          }
        />

        <Route
          path="/company/logs"
          element={
            isLoggedIn &&
            user?.role === "company" &&
            user?.company?.approved ? (
              <AllMaterialLogs />
            ) : (
              <Navigate to="/company/profile" />
            )
          }
        />

        {/* ---------- SUBSCRIPTION PAGE ---------- */}
        <Route
          path="/subscription"
          element={
            isLoggedIn && user?.role === "company" ? (
              <SubscriptionPage />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* ---------- FALLBACK ---------- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}




