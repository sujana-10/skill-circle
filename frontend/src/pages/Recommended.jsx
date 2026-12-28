import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import SkillCard from "../components/SkillCard";

function Recommended() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/matching/recommendations")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2>Recommended for you</h2>
      <p className="muted">
        Ranked by your learning interests, shared free time and ratings.{" "}
        <Link to="/matching/profile">Edit my preferences</Link>
      </p>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && items.length === 0 && (
        <p className="muted">No recommendations yet.</p>
      )}

      <div className="grid">
        {items.map((item) => (
          <SkillCard key={item.skill.id} skill={item.skill}>
            <span className="score">Match {item.score}%</span>
            <ul className="reasons">
              {item.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <div className="card-actions">
              <Link to={`/request/${item.skill.id}`} className="btn">
                Request session
              </Link>
            </div>
          </SkillCard>
        ))}
      </div>
    </div>
  );
}

export default Recommended;