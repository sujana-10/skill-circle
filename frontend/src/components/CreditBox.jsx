import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function CreditBox() {
  const [credits, setCredits] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/credits")
      .then(setCredits)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!credits) return <p className="muted">Loading credits...</p>;

  return (
    <div className="credit-box">
      <div className="stat">
        <span className="stat-value">{credits.available}</span>
        <span className="stat-label">Available</span>
      </div>
      <div className="stat">
        <span className="stat-value">{credits.reserved}</span>
        <span className="stat-label">Reserved</span>
      </div>
      <div className="stat">
        <span className="stat-value">{credits.balance}</span>
        <span className="stat-label">Total</span>
      </div>
      <Link to="/credit-history" className="btn btn-outline">View history</Link>
    </div>
  );
}

export default CreditBox;