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
    <div className="card form-card">
      <h1>Request a session</h1>
      {skill && <SkillCard skill={skill} />}
      {credits && (
        <p className="muted">You have {credits.available} available credits.</p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="startTime">Start time</label>
        <input id="startTime"
          type="datetime-local"
          value={startTime}
          min={nowForInput()}
          onChange={(e) => setStartTime(e.target.value)}
          required
        />

        <label htmlFor="hours">Hours (1 hour = 1 credit)</label>
        <select id="hours" value={hours} onChange={(e) => setHours(e.target.value)}>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={4}>4</option>
        </select>

        <label htmlFor="message">Message (optional)</label>
        <textarea id="message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={500}
        />

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={submitting || !skill}>
          {submitting ? "Sending..." : "Send request"}
        </button>
      </form>

      <section className="reviews">
        <h2>What others say</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="review">
            <span className="stars" aria-label={`${r.rating} out of 5`}>
              {"★".repeat(r.rating)}
            </span>
            <span className="muted">{r.reviewerName}</span>
            {r.comment && <p>{r.comment}</p>}
          </div>
        ))}
      </section>
    </div>
  );
}

export default RequestSession;