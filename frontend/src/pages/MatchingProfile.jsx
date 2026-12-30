import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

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

  useEffect(() => {
    Promise.all([apiRequest("/categories"), apiRequest("/matching/profile")])
      .then(([cats, profile]) => {
        setCategories(cats);
        setInterests(profile.interestCategoryIds);
        setSlots(profile.slots.map((s) => `${s.day}|${s.part}`));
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
    <div className="page narrow">
      <div className="page-head">
        <div>
          <h1>My preferences</h1>
          <p className="muted">These help us recommend skills and people that fit you.</p>
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      <section className="panel">
        <h2>What do you want to learn?</h2>
        <div className="checks">
          {categories.map((c) => (
            <label key={c.id}>
              <input
                type="checkbox"
                checked={interests.includes(c.id)}
                onChange={() => toggleInterest(c.id)}
              />
              {c.name}
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2>When are you usually free?</h2>
        <div className="table-wrap">
          <table className="table availability">
            <thead>
              <tr>
                <th></th>
                {PARTS.map(([value, label]) => (
                  <th key={value}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(([day, dayLabel]) => (
                <tr key={day}>
                  <th>{dayLabel}</th>
                  {PARTS.map(([part]) => {
                    const key = `${day}|${part}`;
                    return (
                      <td key={key}>
                        <input
                          aria-label={`${dayLabel} ${part.toLowerCase()}`}
                          type="checkbox"
                          checked={slots.includes(key)}
                          onChange={() => toggleSlot(key)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="actions">
        <button className="btn" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save preferences"}
        </button>
        {saved && <span className="success" role="status">Saved.</span>}
      </div>
    </div>
  );
}

export default MatchingProfile;