import { useContext, useState, useEffect } from "react";
import axios from "axios";
import { LoanContext } from "../LoanContext.jsx";
import "./Admin.css";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api/admin";

// MODAL COMPONENT
const EditUserModal = ({ user, onClose, onSave }) => {
  const [newName, setNewName] = useState(user.name);
  const [newRole, setNewRole] = useState(user.role);
  const [newPassword, setNewPassword] = useState("");

  const handleSave = () => {
    onSave(newName, newRole, newPassword);
  };

  const resetPass = () => {
    if (window.confirm("Reset password to 12345?")) {
      onSave(user.name, user.role, "12345");
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">

        <h3>Edit User</h3>
        <label>Name</label>
        <input value={newName} onChange={(e)=>setNewName(e.target.value)} />

        <label>Role</label>
        <select value={newRole} onChange={(e)=>setNewRole(e.target.value)}>
          <option>Borrower</option>
          <option>Lender</option>
          <option>Analyst</option>
          <option>Admin</option>
        </select>

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e)=>setNewPassword(e.target.value)}
        />

        <div className="modal-actions">
          <button onClick={resetPass}>Reset Password</button>
          <button onClick={handleSave}>Save</button>
          <button onClick={onClose}>Close</button>
        </div>

      </div>
    </div>
  );
};

export default function Admin() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useContext(LoanContext);

  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("Borrower");
  const [password, setPassword] = useState("");

  if (!currentUser || currentUser.role !== "Admin")
    return <p>Access denied. Admin only.</p>;

  const loadUsers = async () => {
    const res = await axios.get(`${API}/users`);
    setUsers(res.data);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("user");
    navigate("/");
  };

  const addUser = async () => {
    if (!name.trim() || !password.trim()) return alert("Fields empty");

    try {
      await axios.post(`${API}/users`, { name, role, password });
      loadUsers();
      setName("");
      setPassword("");
      setRole("Borrower");
      alert("User added");
    } catch (err) {
      alert(err.response.data.message);
    }
  };

  const deleteUser = async (id, role) => {
    if (role === "Admin") return alert("Cannot delete Admin user");

    if (window.confirm("Delete user?")) {
      await axios.delete(`${API}/users/${id}`);
      loadUsers();
    }
  };

  const saveEdit = async (newName, newRole, newPassword) => {
    await axios.put(`${API}/users/${editing._id}`, {
      name: newName,
      role: newRole,
      password: newPassword
    });
    setEditing(null);
    loadUsers();
  };

  const clearLoans = async () => {
    if (window.confirm("Clear ALL loan data?")) {
      await axios.delete(`${API}/clear-loans`);
      alert("Loan data cleared");
    }
  };

  return (
    <div className="admin-container">
      <header className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <button onClick={()=>navigate("/")}>Home</button>
        <button onClick={handleLogout}>Logout</button>
      </header>

      {/* Add user */}
      <section>
        <h2>Add User</h2>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <select value={role} onChange={e=>setRole(e.target.value)}>
          <option>Borrower</option>
          <option>Lender</option>
          <option>Analyst</option>
          <option>Admin</option>
        </select>
        <button onClick={addUser}>Add User</button>
      </section>

      {/* User list */}
      <section>
        <h2>Users</h2>
        {users.map(u => (
          <div key={u._id} className="user-row">
            <span>{u.name}</span>
            <span>{u.role}</span>

            <button onClick={()=>setEditing(u)}>Edit</button>

            <button
              onClick={()=>deleteUser(u._id, u.role)}
              disabled={u.role==="Admin"}>
              Delete
            </button>
          </div>
        ))}
      </section>

      <section>
        <h2>Data Management</h2>
        <button className="danger" onClick={clearLoans}>Clear All Loan Data</button>
      </section>

      {editing && (
        <EditUserModal
          user={editing}
          onSave={saveEdit}
          onClose={()=>setEditing(null)}
        />
      )}
    </div>
  );
}
