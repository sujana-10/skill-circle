import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function DisputeCard({ dispute, onResolve }) {
  const [note, setNote] = useState("");

  return (
    <div className="session-row dispute-card">
      <div>
        <strong>{dispute.skillTitle}</strong>
        <p className="muted">
          Learner: {dispute.learnerName} · Provider: {dispute.providerName} ·{" "}
          {dispute.hours} credit(s)
        </p>
        <p>
          <strong>Raised by {dispute.raisedByName}:</strong> {dispute.reason}
        </p>
        <textarea
          rows={2}
          placeholder="Note for both people (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
        />
      </div>
      <div className="card-actions">
        <button
          className="btn"
          onClick={() => onResolve(dispute.id, "REFUND_LEARNER", note)}
        >
          Refund learner
        </button>
        <button
          className="btn btn-outline"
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
    <div>
      <h2>Open disputes</h2>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && disputes.length === 0 && (
        <p className="muted">No open disputes.</p>
      )}
      {disputes.map((d) => (
        <DisputeCard key={d.id} dispute={d} onResolve={handleResolve} />
      ))}
    </div>
  );
}

export default AdminDisputes;