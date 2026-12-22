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
    <div>
      <h2>Credit history</h2>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && transactions.length === 0 && (
        <p className="muted">No transactions yet.</p>
      )}

      {transactions.length > 0 && (
        <table className="ledger">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Description</th>
              <th>Credits</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id}>
                <td>{new Date(t.createdAt).toLocaleString()}</td>
                <td>{formatType(t.type)}</td>
                <td>{t.description}</td>
                                <td>
                  {t.type === "TRANSFER_OUT" || t.type === "RESERVE"
                    ? `-${t.amount}`
                    : `+${t.amount}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Credits;