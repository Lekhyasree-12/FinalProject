import { useState, useContext } from "react";
import { LoanContext } from "../LoanContext.jsx";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

export default function Login({ isRegisterMode = false, hideSwitch = false }) {
  const { setCurrentUser } = useContext(LoanContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Borrower");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(isRegisterMode);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (isRegister) {
        // REGISTER API
        const res = await axios.post("http://localhost:5000/api/auth/register", {
          name,
          email,
          password,
          role,
        });

        alert("Registration successful! Please login.");
        setIsRegister(false);
        return;
      }

      // LOGIN API
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      const user = res.data.user;

      // Save user in context + localStorage
      setCurrentUser(user);
      localStorage.setItem("user", JSON.stringify(user));

      alert(`Welcome ${user.name}!`);

      // Role-based navigation
      if (user.role === "Borrower") navigate("/borrower");
      else if (user.role === "Lender") navigate("/lender");
      else if (user.role === "Admin") navigate("/admin");
      else navigate("/analyst");

    } catch (err) {
      alert(err.response?.data?.message || "Login/Register failed");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2 className="login-title">{isRegister ? "Register" : "Login"}</h2>

        <form onSubmit={handleSubmit} className="login-form">

          {/* Name only for register */}
          {isRegister && (
            <div className="form-group">
              <input
                className="login-input"
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          {/* Email for BOTH login & register */}
          <div className="form-group">
            <input
              className="login-input"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <input
              className="login-input"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Role selection only during Register */}
          {isRegister && (
            <div className="form-group">
              <select
                className="login-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Borrower">Borrower</option>
                <option value="Lender">Lender</option>
                <option value="Admin">Admin</option>
                <option value="Analyst">Analyst</option>
              </select>
            </div>
          )}

          <button type="submit" className="login-button">
            {isRegister ? "Register" : "Login"}
          </button>
        </form>

        {!hideSwitch && (
          <button
            type="button"
            className="switch-button"
            onClick={() => setIsRegister(!isRegister)}
          >
            {isRegister
              ? "Already have an account? Login"
              : "No account? Register"}
          </button>
        )}
      </div>
    </div>
  );
}
