import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import skillsImage from "../assets/skills-book.jpg";

const steps = [
  ["Share a skill", "List something you can teach, from coding to cooking."],
  ["Earn credits", "Get one time credit for every hour you help someone."],
  ["Learn something new", "Spend your credits to book sessions with others."],
];

// Extra wording and icons for known categories. The list itself comes from the backend,
// and a category without an entry here gets the default. Icons are 24x24 line drawings.
const categoryDetails = {
  "Technology": ["Coding, apps and computers", "M4 5h16v11H4zM2 20h20"],
  "Arts & Crafts": ["Painting, drawing and making", "M4 20c4 0 6-1 6-4a3 3 0 0 0-6 0zM10 13l9-9 2 2-9 9"],
  "Languages": ["Speaking, reading and writing", "M4 5h16v11H10l-6 4zM8 9h8M8 12h5"],
  "Music": ["Instruments and singing", "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0"],
  "Academics": ["Study help and tutoring", "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5"],
  "Cooking": ["Everyday meals and baking", "M4 11h16v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 11h20M9 7V4M15 7V4"],
  "Fitness": ["Movement, strength and yoga", "M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"],
};

const defaultDetails = [
  "Share and learn this skill",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
];

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Home() {
  const { user } = useAuth();
  const startLink = user ? "/dashboard" : "/register";
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    // If this fails, the "All skills" tile still leads to the Browse page
    apiRequest("/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="landing">
      <section className="wrap hero">
        <h1 className="hero-title">Turn what you know into time to learn</h1>

        <div className="hero-intro">
          <p>
            Help someone for an hour and earn one credit. Spend it learning from
            someone else. No money changes hands.
          </p>
          <div className="actions">
            <Link to={startLink} className="btn">
              {user ? "Go to dashboard" : "Join the circle"}
            </Link>
            <Link to="/browse-skills" className="btn btn-secondary">Explore skills</Link>
          </div>
        </div>

        <div className="hero-art">
          <img className="hero-photo" src={skillsImage} alt="An open book sharing skills: language, music, art, fitness, technology, cooking and science" />
        </div>

        <div className="rate-card">
          <h2>Everyone's hour counts the same</h2>
          <p className="rate">1 = 1</p>
          <p>One hour of help is one credit, whatever the skill.</p>
        </div>

        <ul className="loop" aria-label="The credit loop">
          <li>Teach an hour</li>
          <li>Earn a credit</li>
          <li>Learn an hour</li>
        </ul>

        <div className="hours-card">
          <h2>Book what you need</h2>
          <p className="muted">Sessions run from 1 to 4 hours.</p>
          <div className="hours">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} role="img" aria-label={`${n} hour session costs ${n} credit${n > 1 ? "s" : ""}`}>
                {Array.from({ length: n }, (_, i) => <i key={i} />)}
                <span>{n}h</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-intro">
          <h2>How it works</h2>
          <p>Three steps, and time is the only thing you trade.</p>
        </div>
        <ol className="steps">
          {steps.map(([title, text], i) => (
            <li key={title} className={`step step-${i + 1}`}>
              <h3>{title}</h3>
              <p>{text}</p>
              <div className="step-visual" aria-hidden="true">
                {i === 0 && (
                  <>
                    <span className="chip">Guitar</span>
                    <span className="chip">Spanish</span>
                    <span className="chip">Baking</span>
                  </>
                )}
                {i === 1 && (
                  <>
                    <span className="coin">+1</span>
                    <span>for 1 hour taught</span>
                  </>
                )}
                {i === 2 && (
                  <>
                    <span className="chip">1 hour lesson</span>
                    <span className="coin">−1</span>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap section">
        <div className="section-intro">
          <h2>Explore by category</h2>
          <p>Pick something to learn, or find where your own skill fits.</p>
        </div>
        <div className="category-grid">
          {categories.map(({ id, name, image }) => {
            const [text, icon] = categoryDetails[name] ?? defaultDetails;
            return (
              <Link to={`/browse-skills?category=${id}`} key={id} className="category-card">
                <span className="ticket">
                  <span className="ticket-stub">
                    {image ? (
                      <img className="category-icon" src={image} alt="" />
                    ) : (
                      <span className="category-icon"><Icon path={icon} /></span>
                    )}
                    <span className="stub-note">1 hour, 1 credit</span>
                  </span>
                  <strong>{name}</strong>
                  <span>{text}</span>
                </span>
              </Link>
            );
          })}
          <Link to="/browse-skills" className="category-card category-all">
            <span className="ticket">
              <span className="ticket-stub">
                <span className="category-icon"><Icon path="M7 17L17 7M9 7h8v8" /></span>
                <span className="stub-note">Browse</span>
              </span>
              <strong>All skills</strong>
              <span>See everything on offer</span>
            </span>
          </Link>
        </div>
      </section>

      <footer className="wrap footer">
        <div className="closing">
          <div>
            <h2>Have an hour to share?</h2>
            <p>New members start with 5 credits. Teach to earn more.</p>
          </div>
          <Link to={startLink} className="btn btn-accent btn-lg">
            {user ? "Go to dashboard" : "Join the circle"}
          </Link>
        </div>
        <div className="footer-line">
          <span><strong>Skill Circle</strong>, where 1 hour = 1 credit.</span>
          <Link to="/browse-skills">Browse skills</Link>
        </div>
      </footer>
    </div>
  );
}

export default Home;
