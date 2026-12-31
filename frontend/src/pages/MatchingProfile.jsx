import { Fragment, useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import CategoryArt from "../components/CategoryArt";

const DAYS = [
  ["MONDAY", "Mon"],
  ["TUESDAY", "Tue"],
  ["WEDNESDAY", "Wed"],
  ["THURSDAY", "Thu"],
  ["FRIDAY", "Fri"],
  ["SATURDAY", "Sat"],
  ["SUNDAY", "Sun"],
];

const PARTS = [
  ["MORNING", "Morning"],
  ["AFTERNOON", "Afternoon"],
  ["EVENING", "Evening"],
];

function MatchingProfile() {
  const [categories, setCategories] = useState([]);
  const [interests, setInterests] = useState([]);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false); // saving earlier would wipe what is stored

  useEffect(() => {
    Promise.all([apiRequest("/categories"), apiRequest("/matching/profile")])
      .then(([cats, profile]) => {
        setCategories(cats);
        setInterests(profile.interestCategoryIds);
        setSlots(profile.slots.map((s) => `${s.day}|${s.part}`));
        setLoaded(true);
      })
      .catch((err) => setError(err.message));
  }, []);

  function toggleInterest(id) {
    setSaved(false);
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSlot(key) {
    setSaved(false);
    setSlots((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  }

  async function handleSave() {
    setError("");
    setSaving(true);
    try {
      await apiRequest("/matching/profile", {
        method: "PUT",
        body: {
          interestCategoryIds: interests,
          slots: slots.map((key) => {
            const [day, part] = key.split("|");
            return { day, part };
          }),
        },
      });
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card prefs-card">
      <header className="prefs-head">
        <h1>My preferences</h1>
        <p className="muted">These help us recommend skills and people that fit you.</p>
      </header>

      <section>
        <h2>What do you want to learn?</h2>
        <div className="prefs-topics">
          {categories.map((c) => (
            <label key={c.id} className="prefs-topic">
              <input
                type="checkbox"
                checked={interests.includes(c.id)}
                onChange={() => toggleInterest(c.id)}
              />
              <span className="prefs-art">
                <CategoryArt name={c.name} />
              </span>
              <span>{c.name}</span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2>When are you usually free?</h2>
        <div className="prefs-week">
          <span />
          {DAYS.map(([day, dayLabel]) => (
            <span key={day} className="prefs-day" aria-hidden="true">{dayLabel}</span>
          ))}
          {PARTS.map(([part, partLabel]) => (
            <Fragment key={part}>
              <span className="prefs-part" aria-hidden="true">{partLabel}</span>
              {DAYS.map(([day, dayLabel]) => {
                const key = `${day}|${part}`;
                return (
                  <label key={key} className="prefs-slot">
                    <input
                      aria-label={`${dayLabel} ${part.toLowerCase()}`}
                      type="checkbox"
                      checked={slots.includes(key)}
                      onChange={() => toggleSlot(key)}
                    />
                  </label>
                );
              })}
            </Fragment>
          ))}
        </div>
        <p className="muted prefs-hint">Tap a box to mark yourself free.</p>
      </section>

      <footer className="prefs-foot">
        {error && <p className="error" role="alert">{error}</p>}
        {saved && <span className="success" role="status">Saved.</span>}
        <span className="muted">
          {interests.length} {interests.length === 1 ? "topic" : "topics"} · {slots.length} free {slots.length === 1 ? "slot" : "slots"}
        </span>
        <button className="btn" onClick={handleSave} disabled={saving || !loaded}>
          {saving ? "Saving..." : "Save preferences"}
        </button>
      </footer>
    </div>
  );
}

export default MatchingProfile;