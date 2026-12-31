import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import SkillCard from "../components/SkillCard";

function Browse() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  // The chosen category lives in the address, e.g. /browse-skills?category=2
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryId = searchParams.get("category") ?? "";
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
    <div className="page">
      <div className="page-head">
        <h1>Browse skills</h1>
      </div>

      <div className="toolbar">
        <input
          type="text"
          aria-label="Search by title"
          placeholder="Search by title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select aria-label="Category" value={categoryId} onChange={(e) => setSearchParams(e.target.value ? { category: e.target.value } : {}, { replace: true })}>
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
        <div className="empty">
          <strong>No skills found</strong>
          <p>Try a different word or choose another category.</p>
        </div>
      )}

      <div className="grid">
        {skills.map((skill) => (
          <SkillCard key={skill.id} skill={skill}>
            {user && user.id !== skill.ownerId && (
              <Link to={`/request-session/${skill.id}`} className="btn">
                Request session
              </Link>
            )}
            {!user && <p className="muted">Log in to request a session</p>}
          </SkillCard>
        ))}
      </div>
    </div>
  );
}

export default Browse;