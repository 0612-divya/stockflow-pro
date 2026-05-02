import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserList } from "../../slices/userSlice";
import { deleteUser } from "../../slices/adminSlice";

export default function UsersList() {
  const dispatch = useDispatch();

  const { userList = [], loadingList, errorList } = useSelector(
    (state) => state.users
  );

  /* ================= FETCH USERS ================= */
  useEffect(() => {
    dispatch(fetchUserList());
  }, [dispatch]);

  /* ================= DELETE USER ================= */
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );
    if (!confirmDelete) return;

    await dispatch(deleteUser(id));
    dispatch(fetchUserList());
  };

  /* ================= STYLING ================= */
  const containerStyle = {
    maxWidth: "900px",
    margin: "30px auto",
    padding: "20px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: "#333",
  };

  const headingStyle = {
    color: "#007bff",
    fontSize: "24px",
    marginBottom: "20px",
    textAlign: "center",
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    borderRadius: "8px",
    overflow: "hidden",
    minWidth: "600px",
  };

  const thStyle = {
    backgroundColor: "#007bff",
    color: "white",
    padding: "12px 15px",
    textAlign: "left",
    fontWeight: "600",
  };

  const tdStyle = {
    padding: "10px 15px",
    borderBottom: "1px solid #ddd",
  };

  const trHoverStyle = {
    backgroundColor: "#f5f5f5",
  };

  const deleteButtonStyle = {
    backgroundColor: "#d32f2f",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "500",
    transition: "background-color 0.3s",
  };

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>All Users (Admin)</h2>

      {loadingList && <p>Loading users...</p>}
      {errorList && <p style={{ color: "#d32f2f" }}>{errorList}</p>}

      {userList.length === 0 ? (
        <p>No users found</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Action</th>
              </tr>
            </thead>
            <tbody>
              {userList.map((user, idx) => (
                <tr
                  key={user._id}
                  style={{
                    backgroundColor: idx % 2 === 0 ? "#fff" : "#f9f9f9",
                    transition: "background-color 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#e8f0fe")}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#fff" : "#f9f9f9")
                  }
                >
                  <td style={tdStyle}>{user.name}</td>
                  <td style={tdStyle}>{user.email}</td>
                  <td style={tdStyle}>
                    <button
                      onClick={() => handleDelete(user._id)}
                      style={deleteButtonStyle}
                      onMouseEnter={(e) => (e.target.style.backgroundColor = "#b71c1c")}
                      onMouseLeave={(e) => (e.target.style.backgroundColor = "#d32f2f")}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}