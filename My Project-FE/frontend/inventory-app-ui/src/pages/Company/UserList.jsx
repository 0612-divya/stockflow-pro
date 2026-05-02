import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserList, fetchUserProfile } from "../../slices/userSlice";

const UserList = () => {
  const dispatch = useDispatch();

  const {
    userList,
    loadingList,
    errorList,
    profile,
    loadingProfile,
    errorProfile,
  } = useSelector((state) => state.users);

  useEffect(() => {
    dispatch(fetchUserProfile()); 
    dispatch(fetchUserList());   
  }, [dispatch]);

  if (loadingList || loadingProfile) return <p style={loadingStyle}>Loading...</p>;
  if (errorProfile) return <p style={errorStyle}>{errorProfile}</p>;
  if (errorList) return <p style={errorStyle}>{errorList}</p>;

  // Filter users: unassigned OR assigned to my company
  const filteredUsers = userList.filter((user) => {
    const isMyCompany = profile && user.company?._id === profile.company?._id;
    const isUnassigned = !user.company;
    return isMyCompany || isUnassigned;
  });

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>User List</h2>

      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Company</th>
              <th style={thStyle}>Site</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user, idx) => (
                <tr
                  key={user._id}
                  style={{
                    ...rowStyle,
                    backgroundColor: idx % 2 === 0 ? "#f9f9f9" : "#fff",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#e3f2fd"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#f9f9f9" : "#fff"}
                >
                  <td style={tdStyle}>{user.name}</td>
                  <td style={tdStyle}>{user.email}</td>
                  <td style={tdStyle}>{user.company?.companyName || "Unassigned"}</td>
                  <td style={tdStyle}>{user.site?.name || "Unassigned"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={emptyRowStyle}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ================= STYLES =================
const containerStyle = {
  padding: "30px",
  maxWidth: "950px",
  margin: "0 auto",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  backgroundColor: "#f0f4f8",
  borderRadius: "12px",
  boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
};

const headerStyle = {
  color: "#1976d2",
  marginBottom: "20px",
  fontSize: "30px",
  fontWeight: "700",
  textAlign: "center",
};

const tableContainerStyle = {
  overflowX: "auto",
  borderRadius: "12px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "separate",
  borderSpacing: "0",
  fontSize: "15px",
  backgroundColor: "#fff",
  borderRadius: "12px",
  overflow: "hidden",
};

const thStyle = {
  padding: "14px",
  background: "linear-gradient(90deg, #1976d2, #42a5f5)",
  color: "#fff",
  textAlign: "left",
  fontWeight: "700",
  fontSize: "15px",
};

const tdStyle = {
  padding: "12px 14px",
};

const rowStyle = {
  transition: "background-color 0.3s, transform 0.2s",
  cursor: "pointer",
};

const emptyRowStyle = {
  textAlign: "center",
  padding: "20px",
  color: "#757575",
  fontStyle: "italic",
};

const loadingStyle = {
  padding: "20px",
  fontStyle: "italic",
  textAlign: "center",
  color: "#1976d2",
};

const errorStyle = {
  padding: "20px",
  color: "red",
  fontWeight: "600",
  textAlign: "center",
};

export default UserList;