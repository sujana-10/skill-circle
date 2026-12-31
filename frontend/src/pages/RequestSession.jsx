import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import SkillCard from "../components/SkillCard";
import DateTimePicker from "../components/DateTimePicker";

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
    if (!startTime || new Date(startTime) <= new Date()) {
      setError("Pick a start time in the future.");
      return;
    }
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
      navigate("/my-sessions");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card form-card request-card">
      <div>
        <h1>Request a session</h1>
        {skill && <SkillCard skill={skill} />}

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

      <div>
        {credits && (
          <p className="muted">You have {credits.available} available credits.</p>
        )}

        <form onSubmit={handleSubmit}>
          <label id="startTime-label" htmlFor="startTime">Start time</label>
          <DateTimePicker id="startTime"
            labelId="startTime-label"
            value={startTime}
            onChange={setStartTime}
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
      </div>
    </div>
  );
}

export default RequestSession;