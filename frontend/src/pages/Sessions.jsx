import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

function SessionRow({ session, role, onAction }) {
  const started = new Date(session.startTime) <= new Date();
  const iConfirmed =
    role === "learner" ? session.learnerConfirmed : session.providerConfirmed;
  const otherConfirmed =
    role === "learner" ? session.providerConfirmed : session.learnerConfirmed;
  const otherName = role === "learner" ? session.providerName : session.learnerName;

  return (
    <div className="session-row">
      <div>
        <strong>{session.skillTitle}</strong>
        <span className={`status status-${session.status.toLowerCase()}`}>
          {session.status}
        </span>
        <p className="muted">
          {role === "learner" ? "with" : "requested by"} {otherName} ·{" "}
          {new Date(session.startTime).toLocaleString()} · {session.hours} hour(s)
          = {session.hours} credit(s)
        </p>
        {session.message && <p>{session.message}</p>}
        {session.status === "ACCEPTED" && (
          <p className="muted">
            You: {iConfirmed ? "confirmed" : "not confirmed"} · Other person:{" "}
            {otherConfirmed ? "confirmed" : "not confirmed"}
          </p>
        )}
      </div>

      <div className="card-actions">
        {session.status === "PENDING" && role === "provider" && (
          <>
            <button className="btn" onClick={() => onAction(session.id, "accept")}>
              Accept
            </button>
            <button
              className="btn btn-outline"
              onClick={() => onAction(session.id, "decline")}
            >
              Decline
            </button>
          </>
        )}
        {session.status === "PENDING" && role === "learner" && (
          <button
            className="btn btn-outline"
            onClick={() => onAction(session.id, "cancel")}
          >
            Cancel
          </button>
        )}
        {session.status === "ACCEPTED" && !started && (
          <button
            className="btn btn-outline"
            onClick={() => onAction(session.id, "cancel")}
          >
            Cancel
          </button>
        )}
        {session.status === "ACCEPTED" && started && !iConfirmed && (
          <button className="btn" onClick={() => onAction(session.id, "confirm")}>
            Confirm completed
          </button>
        )}
      </div>
    </div>
  );
}

function Sessions() {
  const [outgoing, setOutgoing] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [error, setError] = useState("");

  function load() {
    apiRequest("/sessions/outgoing")
      .then(setOutgoing)
      .catch((err) => setError(err.message));
    apiRequest("/sessions/incoming")
      .then(setIncoming)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAction(id, action) {
    setError("");
    try {
      await apiRequest(`/sessions/${id}/${action}`, { method: "POST" });
      load();
    } catch (err) {
      setError(err.message);
      load();
    }
  }

  return (
    <div>
      <h2>Sessions</h2>
      {error && <p className="error">{error}</p>}

      <h3>Requests I made</h3>
      {outgoing.length === 0 && <p className="muted">Nothing here yet.</p>}
      {outgoing.map((s) => (
        <SessionRow key={s.id} session={s} role="learner" onAction={handleAction} />
      ))}

      <h3>Requests for my skills</h3>
      {incoming.length === 0 && <p className="muted">Nothing here yet.</p>}
      {incoming.map((s) => (
        <SessionRow key={s.id} session={s} role="provider" onAction={handleAction} />
      ))}
    </div>
  );
}

export default Sessions;