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
      navigate("/my-sessions");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card form-card">
      <h1>Report a problem</h1>
      {session && (
        <p className="muted">
          {session.skillTitle} with {otherName} ·{" "}
          {new Date(session.startTime).toLocaleString()}
        </p>
      )}
      <p className="muted">
        An admin will review this. The credits stay reserved until it is resolved.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="reason">What went wrong?</label>
        <textarea id="reason"
          rows={5}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={1000}
          required
        />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={submitting || !session}>
          {submitting ? "Sending..." : "Submit dispute"}
        </button>
      </form>
    </div>
  );
}

export default DisputeForm;