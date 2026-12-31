import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client";

// The tear-off stub on the left of each session: when it happens
function DateStub({ value }) {
  const date = new Date(value);
  return (
    <time className="ses-date" dateTime={value}>
      <span>{date.toLocaleDateString(undefined, { month: "short" })}</span>
      <strong>{date.getDate()}</strong>
      <span>{date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>
    </time>
  );
}

// Is this session waiting for me to do something?
function needsMe(session, role) {
  if (session.status === "PENDING") return role === "provider";
  const iConfirmed = role === "learner" ? session.learnerConfirmed : session.providerConfirmed;
  return session.status === "ACCEPTED" && !iConfirmed && new Date(session.startTime) <= new Date();
}

const hoursText = (n) => `${n} ${n === 1 ? "hour" : "hours"} · ${n} ${n === 1 ? "credit" : "credits"}`;

function SessionRow({ session, role, reviewed, onAction }) {
  const started = new Date(session.startTime) <= new Date();
  const iConfirmed =
    role === "learner" ? session.learnerConfirmed : session.providerConfirmed;
  const otherConfirmed =
    role === "learner" ? session.providerConfirmed : session.learnerConfirmed;
  const otherName = role === "learner" ? session.providerName : session.learnerName;

  return (
    <li className={`ses-item ses-${session.status.toLowerCase()}`}>
      <DateStub value={session.startTime} />
      <div className="ses-info">
        <div className="row-title">
          <strong>{session.skillTitle}</strong>
          <span className={`status status-${session.status.toLowerCase()}`}>
            {session.status}
          </span>
        </div>
        <p className="muted">
          {role === "learner" ? "with" : "requested by"} {otherName} · {hoursText(session.hours)}
        </p>
        {session.message && <p className="ses-message">“{session.message}”</p>}
        {session.status === "ACCEPTED" && (
          <p className="ses-confirm">
            <span className={iConfirmed ? "is-done" : ""}>You: {iConfirmed ? "confirmed" : "not confirmed"}</span>
            <span className={otherConfirmed ? "is-done" : ""}>{otherName}: {otherConfirmed ? "confirmed" : "not confirmed"}</span>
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
          <Link to={`/report-problem/${session.id}`} className="btn btn-secondary">
            Report a problem
          </Link>
        )}
        {session.status === "COMPLETED" && !reviewed && (
          <Link to={`/leave-review/${session.id}`} className="btn">
            Leave a review
          </Link>
        )}
        {session.status === "COMPLETED" && reviewed && (
          <span className="muted">Reviewed</span>
        )}
      </div>
    </li>
  );
}

function Sessions() {
  const [outgoing, setOutgoing] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [reviewedIds, setReviewedIds] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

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

  const views = [
    {
      key: "made",
      label: "Requests I made",
      items: outgoing,
      role: "learner",
      empty: "Sessions you request will show up here.",
    },
    {
      key: "received",
      label: "Requests for my skills",
      items: incoming,
      role: "provider",
      empty: "Requests from people who want to learn from you will show up here.",
    },
    { key: "disputes", label: "Disputes", items: disputes, empty: "You have no disputes." },
  ];
  const view = views.find((v) => v.key === searchParams.get("view")) ?? views[0];

  return (
    <div className="card ses-card">
      <header className="ses-head">
        <h1>Sessions</h1>
        <div className="ses-tabs" role="group" aria-label="Show">
          {views.map((v) => {
            const waiting = v.role ? v.items.filter((item) => needsMe(item, v.role)).length : 0;
            return (
              <button
                key={v.key}
                type="button"
                aria-pressed={v === view}
                onClick={() => setSearchParams({ view: v.key }, { replace: true })}
              >
                {v.label} ({v.items.length})
                {waiting > 0 && <span className="ses-waiting">{waiting} to do</span>}
              </button>
            );
          })}
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="ses-scroll">
        {view.items.length === 0 && (
          <div className="empty">
            <strong>Nothing here yet</strong>
            <p>{view.empty}</p>
          </div>
        )}
        <ul className="ses-list">
          {view.role
            ? view.items.map((s) => (
                <SessionRow
                  key={s.id}
                  session={s}
                  role={view.role}
                  reviewed={reviewedIds.includes(s.id)}
                  onAction={handleAction}
                />
              ))
            : view.items.map((d) => (
                <li key={d.id} className={`ses-item ses-no-date ses-${d.status.toLowerCase()}`}>
                  <div className="ses-info">
                    <div className="row-title">
                      <strong>{d.skillTitle}</strong>
                      <span className={`status status-${d.status.toLowerCase()}`}>{d.status}</span>
                    </div>
                    <p className="muted">
                      Raised by {d.raisedByName} · {d.hours} {d.hours === 1 ? "credit" : "credits"}
                    </p>
                    <p>{d.reason}</p>
                    {d.status === "RESOLVED" && (
                      <p className="muted">
                        Outcome: {d.resolution === "REFUND_LEARNER" ? "learner refunded" : "provider paid"}
                        {d.adminNote ? ` · ${d.adminNote}` : ""}
                      </p>
                    )}
                  </div>
                </li>
              ))}
        </ul>
      </div>
    </div>
  );
}

export default Sessions;