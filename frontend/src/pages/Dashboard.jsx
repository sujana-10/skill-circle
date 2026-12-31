import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";
import SkillCard from "../components/SkillCard";
import skillsImage from "../assets/skills-book.jpg";

function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [credits, setCredits] = useState(null);
  const [upcoming, setUpcoming] = useState(null);
  const [error, setError] = useState("");

  function loadSkills() {
    apiRequest("/skills/mine").then(setSkills).catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadSkills();
    apiRequest("/credits").then(setCredits).catch((err) => setError(err.message));
    Promise.all([apiRequest("/sessions/outgoing"), apiRequest("/sessions/incoming")])
      .then(([outgoing, incoming]) => {
        const all = [
          ...outgoing.map((s) => ({ ...s, otherName: s.providerName })),
          ...incoming.map((s) => ({ ...s, otherName: s.learnerName })),
        ];
        setUpcoming(
          all
            .filter(
              (s) =>
                (s.status === "PENDING" || s.status === "ACCEPTED") &&
                new Date(s.startTime) > new Date()
            )
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
            .slice(0, 5)
        );
      })
      .catch((err) => setError(err.message));
  }, []);

  async function handleRemove(id) {
    if (!window.confirm("Remove this skill?")) return;
    try {
      await apiRequest(`/skills/${id}`, { method: "DELETE" });
      loadSkills();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page dashboard">
      {error && <p className="error">{error}</p>}

      <section className="dash-hero">
        <div className="dash-hero-body">
          <h1>Welcome back, {user.name}</h1>
          <p>Here is your time balance, your skills and what is coming up.</p>
          <dl className="dash-credits">
            <div className="dash-balance">
              <dt>Credit balance</dt>
              <dd>{credits?.balance ?? "–"}</dd>
            </div>
            <div>
              <dt>Reserved</dt>
              <dd>{credits?.reserved ?? "–"}</dd>
            </div>
            <div>
              <dt>Available</dt>
              <dd>{credits?.available ?? "–"}</dd>
            </div>
          </dl>
          <div className="actions">
            <Link to="/recommended-skills" className="btn">See skills for you</Link>
            <Link to="/browse-skills" className="btn btn-secondary">Browse all</Link>
            <Link to="/credit-history" className="dash-history">History</Link>
          </div>
        </div>
        <img className="dash-hero-photo" src={skillsImage} alt="An open book sharing skills: language, music, art, fitness, technology, cooking and science" />
      </section>

      <section>
        <div className="section-head">
          <h2>My skills</h2>
        </div>
        <div className="grid">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill}>
              <div className="actions">
                <Link to={`/skills/${skill.id}/edit`} className="btn btn-secondary btn-sm">
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleRemove(skill.id)}
                >
                  Remove
                </button>
              </div>
            </SkillCard>
          ))}
          <Link to="/skills/offer" className="add-tile">
            <span aria-hidden="true">+</span>
            Add skill
          </Link>
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Upcoming sessions</h2>
          <Link to="/my-sessions">All sessions</Link>
        </div>
        {upcoming === null && !error && <p className="muted">Loading...</p>}
        {upcoming?.length === 0 && (
          <div className="empty">
            <strong>Nothing booked yet</strong>
            <p>Find a skill you want to learn and request a session.</p>
            <Link to="/browse-skills" className="btn btn-secondary">Browse skills</Link>
          </div>
        )}
        {upcoming?.length > 0 && (
          <div className="list">
            {upcoming.map((s) => (
              <div key={s.id} className="row">
                <div>
                  <div className="row-title">
                    <strong>{s.skillTitle}</strong>
                    <span className={`status status-${s.status.toLowerCase()}`}>{s.status}</span>
                  </div>
                  <p className="muted">
                    With {s.otherName} on {new Date(s.startTime).toLocaleString()}
                  </p>
                </div>
                <span className="muted">{s.hours} hour(s)</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
