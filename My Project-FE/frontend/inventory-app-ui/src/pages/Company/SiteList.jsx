import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getCompanySites,
  deleteSite,
  assignUserToSite,
} from "../../slices/siteSlice";
import { fetchUserList } from "../../slices/userSlice";
import SiteForm from "./SiteForm";

const SiteList = () => {
  const dispatch = useDispatch();

  const { list, loading, error } = useSelector((state) => state.site);
  const { userList } = useSelector((state) => state.users);

  const [editSite, setEditSite] = useState(null);

  useEffect(() => {
    dispatch(getCompanySites());
    dispatch(fetchUserList());
  }, [dispatch]);

 const handleDelete = async (id) => {
  const confirmDelete = window.confirm("Are you sure?");
  if (!confirmDelete) return;

  try {
    await dispatch(deleteSite(id)).unwrap();
    await dispatch(fetchUserList());
    alert("Site deleted successfully");

  } catch (err) {  
     alert(err); 
  }
};

  // ASSIGN USER TO SITE
 const handleAssign = async (siteId, userId) => {
  if (!userId) return;

  try {
    await dispatch(assignUserToSite({ siteId, userId })).unwrap();
    alert("User assigned successfully");

  } catch (err) {
    alert(err); 
  }
};

  // Only show users who are NOT assigned to any site
  const availableUsers = userList.filter((user) => !user.site);

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.title}>🏢 Company Sites</h2>

      <div style={styles.formWrapper}>
        <SiteForm editSite={editSite} setEditSite={setEditSite} />
      </div>

      {loading && <p style={styles.loading}>Loading...</p>}
      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Code</th>
              <th style={styles.th}>Address</th>
              <th style={styles.th}>Contact</th>
              <th style={styles.th}>Assign User</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {list.map((site) => (
              <tr key={site._id} style={styles.tr}>
                <td style={styles.td}>{site.name}</td>
                <td style={styles.td}>{site.siteCode}</td>
                <td style={styles.td}>{site.address}</td>
                <td style={styles.td}>{site.contactPerson}</td>

                {/* ASSIGN USER */}
                <td style={styles.td}>
                  <select
                    value={site.user || ""}
                    onChange={(e) => handleAssign(site._id, e.target.value)}
                    disabled={!!site.user}
                    style={styles.select}
                  >
                    <option value="">Select User</option>
                    {availableUsers.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name}
                      </option>
                    ))}
                  </select>
  

                  {site.user && (
                    <span style={styles.assigned}>Assigned</span>
                  )}
                </td>

                {/* ACTIONS */}
                <td style={styles.td}>
                  <button
                    onClick={() => setEditSite(site)}
                    style={styles.editBtn}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(site._id)}
                    style={styles.deleteBtn}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ===== STYLES ===== */
const styles = {
  wrapper: {
    padding: "30px",
    backgroundColor: "#f4f6f9",
    minHeight: "100vh",
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "600",
    marginBottom: "20px",
    color: "#1e293b",
  },
  formWrapper: {
    marginBottom: "30px",
  },
  loading: {
    fontStyle: "italic",
    color: "#555",
  },
  error: {
    color: "#e74c3c",
    fontWeight: "bold",
  },
  tableWrapper: {
    overflowX: "auto",
    backgroundColor: "white",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    backgroundColor: "#1e293b",
    color: "white",
    padding: "12px",
    textAlign: "left",
    fontWeight: "600",
    fontSize: "0.95rem",
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #ddd",
    fontSize: "0.95rem",
  },
  tr: {
    transition: "background-color 0.2s ease",
  },
  select: {
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "0.9rem",
    cursor: "pointer",
  },
  assigned: {
    marginLeft: "10px",
    color: "#2ecc71",
    fontWeight: "bold",
  },
  editBtn: {
    padding: "8px 12px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "#3498db",
    color: "white",
    cursor: "pointer",
    marginRight: "10px",
    transition: "background-color 0.3s ease",
  },
  deleteBtn: {
    padding: "8px 12px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "#e74c3c",
    color: "white",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
};

export default SiteList;
            










