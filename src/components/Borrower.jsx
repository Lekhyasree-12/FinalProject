import { useEffect, useState } from "react";
import axios from "axios";
import "./Borrower.css";
import { useNavigate } from "react-router-dom";

export default function Borrower() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const [loans, setLoans] = useState([]);

  if (!currentUser) return <p>Please log in to access your dashboard.</p>;

  // LOAD LOANS
  useEffect(() => {
    loadLoans();
  }, []);

  const loadLoans = async () => {
    const res = await axios.get("http://localhost:5000/api/loans");
    setLoans(res.data);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("user");
    setCurrentUser(null);
    navigate("/");
  };

  // REQUEST LOAN
  const handleRequest = async (loanId) => {
    try {
      await axios.put(`http://localhost:5000/api/loans/request/${loanId}`, {
        borrowerName: currentUser.name,
      });
      alert("Request sent!");
      loadLoans();
    } catch (err) {
      alert("Failed to send request");
    }
  };

  // PAY EMI
  const handlePayment = async (loanId, monthIndex) => {
    try {
      await axios.put(`http://localhost:5000/api/loans/pay/${loanId}`, {
        borrowerName: currentUser.name,
        monthIndex
      });

      alert("Payment Successful!");
      loadLoans();
    } catch (err) {
      alert("Payment Failed");
    }
  };

  // FILTER LOANS
  const availableLoans = loans.filter((loan) => {
    const req = loan.requests?.find(
      (r) => r.borrowerName === currentUser.name
    );
    return loan.status === "available" && !req;
  });

  const myRequests = loans.flatMap((loan) =>
    loan.requests
      ?.filter((r) => r.borrowerName === currentUser.name)
      .map((req) => ({
        ...req,
        loanId: loan._id,
        amount: loan.amount,
        lender: loan.lender,
        interestRate: loan.interestRate,
        duration: loan.duration,
      })) || []
  );

  const myApproved = myRequests.filter(
    (req) => req.status === "approved" || req.status === "completed"
  );

  const myPending = myRequests.filter(
    (req) => req.status === "requested" || req.status === "rejected"
  );

  return (
    <div className="borrower-dashboard">
      <header className="dashboard-header">
        <h1>Welcome, {currentUser.name}</h1>
        <button className="home-btn" onClick={() => navigate("/")}>🏠 Home</button>
        <button className="logout-btn" onClick={handleLogout}>🚪 Logout</button>
      </header>

      <section>
        <h2>Available Loans</h2>
        <div className="loans-grid">
          {availableLoans.map((loan) => (
            <div key={loan._id} className="loan-card">
              <p><b>Lender:</b> {loan.lender}</p>
              <p><b>Amount:</b> ₹{loan.amount}</p>
              <p><b>Rate:</b> {loan.interestRate}%</p>
              <p><b>Duration:</b> {loan.duration} months</p>
              <button onClick={() => handleRequest(loan._id)}>Request Loan</button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>My Requests</h2>
        <div className="loans-grid">
          {myPending.map((req, i) => (
            <div key={i} className="loan-card">
              <p><b>Amount:</b> ₹{req.amount}</p>
              <p><b>Status:</b> {req.status}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>My Active Loans</h2>
        <div className="loans-grid">
          {myApproved.map((req, i) => (
            <div key={i} className="loan-card">
              <p><b>Lender:</b> {req.lender}</p>
              <p><b>Amount:</b> ₹{req.amount}</p>
              <p><b>Status:</b> {req.status}</p>

              {/* Payments */}
              {req.payments?.map((p, index) => (
                <div key={index}>
                  <span>Month {p.month}: ₹{p.amount}</span>
                  {!p.paid ? (
                    <button onClick={() => handlePayment(req.loanId, index)}>
                      Pay Now
                    </button>
                  ) : (
                    <span>✅ Paid</span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
