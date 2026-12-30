import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import CategoryManager from "../components/CategoryManager";

function DisputeCard({ dispute, onResolve }) {
  const [note, setNote] = useState("");

  return (
    <div className="row dispute-row">
      <div>
        <div className="row-title">
          <strong>{dispute.skillTitle}</strong>
        </div>
        <p className="muted">
          Learner: {dispute.learnerName} · Provider: {dispute.providerName} ·{" "}
          {dispute.hours} credit(s)
        </p>
        <p>
          <strong>Raised by {dispute.raisedByName}:</strong> {dispute.reason}
        </p>
        <textarea
          rows={2}
          aria-label="Note for both people"
          placeholder="Note for both people (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
        />
      </div>
      <div className="actions">
        <button
          className="btn"
          onClick={() => onResolve(dispute.id, "REFUND_LEARNER", note)}
        >
          Refund learner
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => onResolve(dispute.id, "PAY_PROVIDER", note)}
        >
          Pay provider
        </button>
      </div>
    </div>
  );
}

function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function load() {
    apiRequest("/admin/disputes")
      .then(setDisputes)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleResolve(id, resolution, adminNote) {
    setError("");
    try {
      await apiRequest(`/admin/disputes/${id}/resolve`, {
        method: "POST",
        body: { resolution, adminNote },
      });
      load();
    } catch (err) {
      setError(err.message);
      load();
    }
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>Open disputes</h1>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && disputes.length === 0 && (
        <div className="empty">
          <strong>No open disputes</strong>
          <p>New reports from members will appear here.</p>
        </div>
      )}
      {disputes.length > 0 && (
        <div className="list">
          {disputes.map((d) => (
            <DisputeCard key={d.id} dispute={d} onResolve={handleResolve} />
          ))}
        </div>
      )}
      <CategoryManager />
    </div>
  );
}

export default AdminDisputes;