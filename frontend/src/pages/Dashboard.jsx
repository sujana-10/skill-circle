import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";
import SkillCard from "../components/SkillCard";
import CreditBox from "../components/CreditBox";

function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState("");

  function loadSkills() {
    apiRequest("/skills/mine")
      .then(setSkills)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadSkills();
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Remove this skill?")) return;
    try {
      await apiRequest(`/skills/${id}`, { method: "DELETE" });
      loadSkills();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p className="muted">
        {user.email} · {user.role}
      </p>

      <CreditBox />

      <div className="section-header">
        <h3>My skills</h3>
        <Link to="/skills/new" className="btn">
          Offer a skill
        </Link>
      </div>

      {error && <p className="error">{error}</p>}
      {skills.length === 0 && (
        <p className="muted">You haven't offered any skills yet.</p>
      )}

      <div className="grid">
        {skills.map((skill) => (
          <SkillCard key={skill.id} skill={skill}>
            <div className="card-actions">
              <Link to={`/skills/${skill.id}/edit`} className="btn btn-outline">
                Edit
              </Link>
              <button
                className="btn btn-outline"
                onClick={() => handleDelete(skill.id)}
              >
                Remove
              </button>
            </div>
          </SkillCard>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;