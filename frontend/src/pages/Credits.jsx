import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function formatType(type) {
  return type.replaceAll("_", " ").toLowerCase();
}

function Credits() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/credits/transactions")
      .then(setTransactions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Credit history</h1>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && transactions.length === 0 && (
        <div className="empty">
          <strong>No transactions yet</strong>
          <p>Credits you earn and spend will be listed here.</p>
        </div>
      )}

      {transactions.length > 0 && (
        <div className="table-wrap">
          <table className="table ledger">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th className="num">Credits</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td data-label="Date">{new Date(t.createdAt).toLocaleString()}</td>
                  <td data-label="Type"><span className="type">{formatType(t.type)}</span></td>
                  <td data-label="Description">{t.description}</td>
                  <td
                    data-label="Credits"
                    className={`num ${
                      t.type === "TRANSFER_OUT" || t.type === "RESERVE" ? "credit-out" : "credit-in"
                    }`}
                  >
                    {t.type === "TRANSFER_OUT" || t.type === "RESERVE"
                      ? `-${t.amount}`
                      : `+${t.amount}`}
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

export default Credits;