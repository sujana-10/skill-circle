import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function DisputeForm() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([apiRequest("/sessions/outgoing"), apiRequest("/sessions/incoming")])
      .then(([outgoing, incoming]) => {
        const found = [...outgoing, ...incoming].find(
          (s) => String(s.id) === sessionId
        );
        if (found) setSession(found);
        else setError("Session not found");
      })
      .catch((err) => setError(err.message));
  }, [sessionId]);

  const otherName = session
    ? session.learnerId === user.id
      ? session.providerName
      : session.learnerName
    : "";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/disputes", {
        method: "POST",
        body: { sessionId: Number(sessionId), reason },
      });
      navigate("/sessions");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h2>Report a problem</h2>
      {session && (
        <p className="muted">
          {session.skillTitle} with {otherName} ·{" "}
          {new Date(session.startTime).toLocaleString()}
        </p>
      )}
      <p className="muted">
        An admin will review this. The credits stay reserved until it is resolved.
      </p>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>What went wrong?</label>
        <textarea
          rows={5}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={1000}
          required
        />
        <button className="btn" type="submit" disabled={submitting || !session}>
          {submitting ? "Sending..." : "Submit dispute"}
        </button>
      </form>
    </div>
  );
}

export default DisputeForm;