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
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Recommended for you</h1>
          <p className="muted">Ranked by your learning interests, shared free time and ratings.</p>
        </div>
        <Link to="/my-preferences" className="btn btn-secondary">Edit my preferences</Link>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && items.length === 0 && (
        <div className="empty">
          <strong>No recommendations yet</strong>
          <p>Tell us what you want to learn and when you are free.</p>
          <Link to="/my-preferences" className="btn">Set my preferences</Link>
        </div>
      )}

      <div className="grid">
        {items.map((item) => (
          <SkillCard key={item.skill.id} skill={item.skill}>
            <span className="badge score">Match {item.score}%</span>
            <ul className="reasons">
              {item.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            <Link to={`/request-session/${item.skill.id}`} className="btn">
                Request session
              </Link>
          </SkillCard>
        ))}
      </div>
    </div>
  );
}

export default Recommended;