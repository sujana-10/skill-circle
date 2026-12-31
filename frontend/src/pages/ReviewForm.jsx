import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

function ReviewForm() {
  const { sessionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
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
      await apiRequest("/reviews", {
        method: "POST",
        body: { sessionId: Number(sessionId), rating: Number(rating), comment },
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
      <h1>Leave a review</h1>
      {session && (
        <p className="muted">
          {session.skillTitle} with {otherName}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="rating">Rating</label>
        <select id="rating" value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value={5}>5 - Excellent</option>
          <option value={4}>4 - Good</option>
          <option value={3}>3 - Okay</option>
          <option value={2}>2 - Poor</option>
          <option value={1}>1 - Bad</option>
        </select>

        <label htmlFor="comment">Comment (optional)</label>
        <textarea id="comment"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
        />

        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={submitting || !session}>
          {submitting ? "Saving..." : "Submit review"}
        </button>
      </form>
    </div>
  );
}

export default ReviewForm;