import React, { useContext, useEffect, useState } from "react";
import { LoanContext } from "../LoanContext";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as ReTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";
import "./Analyst.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Analyst() {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser } = useContext(LoanContext);

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  // UI filters
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortKey, setSortKey] = useState("newest");

  if (!currentUser) return <p>Please log in to access your dashboard.</p>;

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("user");
    navigate("/");
    alert("Logged out successfully!");
  };

  // ==================================
  // LOAD ANALYTICS FROM BACKEND
  // ==================================
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/loans/analysis");
        setAnalysis(res.data);
      } catch (err) {
        console.error("ANALYST LOAD ERROR:", err);
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (!analysis) return <p>Failed to load analysis data.</p>;

  const {
    totalLoans,
    availableLoans,
    activeLoans,
    totalAmount,
    avgInterestRate,
    statusCounts,
    lenderBarData,
    flattenedAgreements
  } = analysis;

  // ====================================
  // PIE CHART STATUS DATA
  // ====================================
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value
  }));

  // ====================================
  // SEARCH + FILTER + SORT
  // ====================================
  const filteredLoans = (() => {
    let list = [...flattenedAgreements];

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (l) =>
          l.lender.toLowerCase().includes(q) ||
          l.borrower.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "All") {
      list = list.filter(
        (l) => l.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    switch (sortKey) {
      case "highest":
        list.sort((a, b) => b.amount - a.amount);
        break;
      case "lowest":
        list.sort((a, b) => a.amount - b.amount);
        break;
      case "interest":
        list.sort((a, b) => b.interestRate - a.interestRate);
        break;
      default:
        list.sort((a, b) => (b.id > a.id ? 1 : -1)); // newest first
    }

    return list;
  })();

  const PIE_COLORS = ["#6a5acd", "#43a047", "#ffb300", "#e53935", "#9c27b0"];

  // ====================================
  // UI
  // ====================================
  return (
    <div className="analyst-root">
      <div className="analyst-inner">

        <header className="analyst-header">
          <div>
            <h2 className="section-title">Loan Analytics Dashboard</h2>
            <p className="subtitle">System-wide loan overview & insights</p>
          </div>

          <div className="analyst-actions">
            <button className="home-btn" onClick={() => navigate("/")}>🏠 Home</button>
            <button className="logout-btn" onClick={handleLogout}>🚪 Logout</button>
          </div>
        </header>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-title">Total Offers</div>
            <div className="stat-value">{totalLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Active Agreements</div>
            <div className="stat-value">{activeLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Available Offers</div>
            <div className="stat-value">{availableLoans}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Total Amount</div>
            <div className="stat-value">₹{totalAmount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Avg Interest</div>
            <div className="stat-value">{avgInterestRate}%</div>
          </div>
        </div>

        {/* Charts */}
        <div className="charts">
          <div className="chart-card">
            <h4 className="chart-title">Status Distribution</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={35}
                  label
                >
                  {statusData.map((e, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ReTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h4 className="chart-title">Top Lenders</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={lenderBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <ReTooltip />
                <Legend />
                <Bar dataKey="total" fill="#6a5acd" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-card">
          <input
            type="text"
            className="search-input"
            placeholder="Search lender/borrower/id..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>All</option>
            <option>available</option>
            <option>requested</option>
            <option>approved</option>
            <option>rejected</option>
            <option>completed</option>
          </select>

          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
            <option value="interest">Highest Interest</option>
          </select>
        </div>

        {/* Table */}
        <div className="loans-table-container">
          <table>
            <thead>
              <tr>
                <th>Offer ID</th>
                <th>Lender</th>
                <th>Borrower</th>
                <th>Amount</th>
                <th>Interest</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredLoans.map((loan, idx) => (
                <tr key={idx}>
                  <td>{loan.id}</td>
                  <td>{loan.lender}</td>
                  <td>{loan.borrower}</td>
                  <td>₹{loan.amount}</td>
                  <td>{loan.interestRate}%</td>
                  <td>{loan.duration}m</td>
                  <td>
                    <span className={`status-badge ${loan.status}`}>
                      {loan.status}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredLoans.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-row">
                    No loans found with current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
