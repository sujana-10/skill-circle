import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import SkillCard from "../components/SkillCard";

function nowForInput() {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

function RequestSession() {
  const { skillId } = useParams();
  const navigate = useNavigate();

  const [skill, setSkill] = useState(null);
  const [credits, setCredits] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [hours, setHours] = useState(1);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest(`/skills/${skillId}`)
      .then(setSkill)
      .catch((err) => setError(err.message));
    apiRequest("/credits")
      .then(setCredits)
      .catch((err) => setError(err.message));
    apiRequest(`/reviews/skill/${skillId}`)
      .then(setReviews)
      .catch((err) => setError(err.message));
  }, [skillId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiRequest("/sessions", {
        method: "POST",
        body: {
          skillId: Number(skillId),
          startTime,
          hours: Number(hours),
          message,
        },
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
      <h2>Request a session</h2>
      {skill && <SkillCard skill={skill} />}
      {credits && (
        <p className="muted">You have {credits.available} available credits.</p>
      )}
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>Start time</label>
        <input
          type="datetime-local"
          value={startTime}
          min={nowForInput()}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />

        <label>Hours (1 hour = 1 credit)</label>
        <select value={hours} onChange={(e) => setHours(e.target.value)}>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={4}>4</option>
        </select>

        <label>Message (optional)</label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
        />

        <button className="btn" type="submit" disabled={submitting || !skill}>
          {submitting ? "Sending..." : "Send request"}
        </button>
      </form>

      <h3>What others say</h3>
      {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {reviews.map((r) => (
        <div key={r.id} className="review">
          <strong>{"★".repeat(r.rating)}</strong>
          <span className="muted"> {r.reviewerName}</span>
          {r.comment && <p>{r.comment}</p>}
        </div>
      ))}
    </div>
  );
}

export default RequestSession;