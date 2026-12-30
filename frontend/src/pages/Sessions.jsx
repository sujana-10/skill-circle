import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function SessionRow({ session, role, reviewed, onAction }) {
  const started = new Date(session.startTime) <= new Date();
  const iConfirmed =
    role === "learner" ? session.learnerConfirmed : session.providerConfirmed;
  const otherConfirmed =
    role === "learner" ? session.providerConfirmed : session.learnerConfirmed;
  const otherName = role === "learner" ? session.providerName : session.learnerName;

  return (
    <div className="row">
      <div>
        <div className="row-title">
          <strong>{session.skillTitle}</strong>
          <span className={`status status-${session.status.toLowerCase()}`}>
            {session.status}
          </span>
        </div>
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
        {session.status === "DISPUTED" && (
          <p className="muted">An admin is reviewing this session.</p>
        )}
      </div>

      <div className="actions">
        {session.status === "PENDING" && role === "provider" && (
          <>
            <button className="btn" onClick={() => onAction(session.id, "accept")}>
              Accept
            </button>
            <button
              className="btn btn-danger"
              onClick={() => onAction(session.id, "decline")}
            >
              Decline
            </button>
          </>
        )}
        {session.status === "PENDING" && role === "learner" && (
          <button
            className="btn btn-danger"
            onClick={() => onAction(session.id, "cancel")}
          >
            Cancel
          </button>
        )}
        {session.status === "ACCEPTED" && !started && (
          <button
            className="btn btn-danger"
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
        {session.status === "ACCEPTED" && started && (
          <Link to={`/dispute/${session.id}`} className="btn btn-secondary">
            Report a problem
          </Link>
        )}
        {session.status === "COMPLETED" && !reviewed && (
          <Link to={`/review/${session.id}`} className="btn">
            Leave a review
          </Link>
        )}
        {session.status === "COMPLETED" && reviewed && (
          <span className="muted">Reviewed</span>
        )}
      </div>
    </div>
  );
}

function Sessions() {
  const [outgoing, setOutgoing] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [reviewedIds, setReviewedIds] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [error, setError] = useState("");

  function load() {
    apiRequest("/sessions/outgoing")
      .then(setOutgoing)
      .catch((err) => setError(err.message));
    apiRequest("/sessions/incoming")
      .then(setIncoming)
      .catch((err) => setError(err.message));
    apiRequest("/reviews/reviewed-sessions")
      .then(setReviewedIds)
      .catch((err) => setError(err.message));
    apiRequest("/disputes/mine")
      .then(setDisputes)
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
    <div className="page">
      <div className="page-head">
        <h1>Sessions</h1>
      </div>
      {error && <p className="error">{error}</p>}

      <section>
        <div className="section-head">
          <h2>Requests I made</h2>
        </div>
        {outgoing.length === 0 && (
          <div className="empty">
            <strong>Nothing here yet</strong>
            <p>Sessions you request will show up here.</p>
          </div>
        )}
        {outgoing.length > 0 && (
          <div className="list">
            {outgoing.map((s) => (
              <SessionRow
                key={s.id}
                session={s}
                role="learner"
                reviewed={reviewedIds.includes(s.id)}
                onAction={handleAction}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="section-head">
          <h2>Requests for my skills</h2>
        </div>
        {incoming.length === 0 && (
          <div className="empty">
            <strong>Nothing here yet</strong>
            <p>Requests from people who want to learn from you will show up here.</p>
          </div>
        )}
        {incoming.length > 0 && (
          <div className="list">
            {incoming.map((s) => (
              <SessionRow
                key={s.id}
                session={s}
                role="provider"
                reviewed={reviewedIds.includes(s.id)}
                onAction={handleAction}
              />
            ))}
          </div>
        )}
      </section>

      {disputes.length > 0 && (
        <section>
          <div className="section-head">
            <h2>Disputes</h2>
          </div>
          <div className="list">
            {disputes.map((d) => (
              <div key={d.id} className="row">
                <div>
                  <div className="row-title">
                    <strong>{d.skillTitle}</strong>
                    <span className={`status status-${d.status.toLowerCase()}`}>
                      {d.status}
                    </span>
                  </div>
                  <p className="muted">
                    Raised by {d.raisedByName} · {d.hours} credit(s)
                  </p>
                  <p>{d.reason}</p>
                  {d.status === "RESOLVED" && (
                    <p className="muted">
                      Outcome:{" "}
                      {d.resolution === "REFUND_LEARNER"
                        ? "learner refunded"
                        : "provider paid"}
                      {d.adminNote ? ` · ${d.adminNote}` : ""}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Sessions;