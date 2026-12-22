import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import SkillCard from "../components/SkillCard";

function Browse() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/categories")
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (categoryId) params.append("categoryId", categoryId);
    if (query.trim()) params.append("q", query.trim());
    const qs = params.toString();

    apiRequest(`/skills${qs ? `?${qs}` : ""}`)
      .then((data) => {
        setSkills(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [categoryId, query]);

  return (
    <div>
      <h2>Browse skills</h2>

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search by title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && skills.length === 0 && (
        <p className="muted">No skills found.</p>
      )}

      <div className="grid">
        {skills.map((skill) => (
          <SkillCard key={skill.id} skill={skill}>
            {user && user.id !== skill.ownerId && (
              <div className="card-actions">
                <Link to={`/request/${skill.id}`} className="btn">
                  Request session
                </Link>
              </div>
            )}
            {!user && <p className="muted">Log in to request a session</p>}
          </SkillCard>
        ))}
      </div>
    </div>
  );
}

export default Browse;