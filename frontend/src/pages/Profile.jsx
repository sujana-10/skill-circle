import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AdminDisputes from "./AdminDisputes";
import CategoryManager from "../components/CategoryManager";
import AdminManager from "../components/AdminManager";

// Extra tabs that only administrators see
const ADMIN_TABS = {
  disputes: ["Disputes", AdminDisputes],
  categories: ["Categories", CategoryManager],
  users: ["Users", AdminManager],
};

function ProfileDetails() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [details, setDetails] = useState({ saving: false, error: "", done: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [security, setSecurity] = useState({ saving: false, error: "", done: "" });

  async function submit(e, setStatus, action, done) {
    e.preventDefault();
    setStatus({ saving: true, error: "", done: "" });
    try {
      await action();
      setStatus({ saving: false, error: "", done });
    } catch (err) {
      setStatus({ saving: false, error: err.message, done: "" });
    }
  }

  const saveDetails = (e) =>
    submit(e, setDetails, () => updateProfile(name, bio), "Profile saved.");

  const savePassword = (e) =>
    submit(
      e,
      setSecurity,
      async () => {
        await apiRequest("/auth/password", {
          method: "PUT",
          body: { currentPassword, newPassword },
        });
        setCurrentPassword("");
        setNewPassword("");
      },
      "Password changed."
    );

  return (
    <div className="card form-card profile-card">
      <section>
        <h1>Your profile</h1>
        <form onSubmit={saveDetails}>
          <label htmlFor="name">Name</label>
          <input id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
          />
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={user.email} readOnly />
          <label htmlFor="bio">About you (optional)</label>
          <textarea id="bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={500}
          />
          {details.error && <p className="error" role="alert">{details.error}</p>}
          {details.done && <p className="muted" role="status">{details.done}</p>}
          <button className="btn" type="submit" disabled={details.saving}>
            {details.saving ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>

      <section>
        <h2>Change password</h2>
        <form onSubmit={savePassword}>
          <label htmlFor="currentPassword">Current password</label>
          <input id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
          <label htmlFor="newPassword">New password</label>
          <input id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={6}
            maxLength={72}
            required
          />
          <p className="hint">At least 6 characters</p>
          {security.error && <p className="error" role="alert">{security.error}</p>}
          {security.done && <p className="muted" role="status">{security.done}</p>}
          <button className="btn btn-secondary" type="submit" disabled={security.saving}>
            {security.saving ? "Changing..." : "Change password"}
          </button>
        </form>
        <p className="profile-more">
          <Link to="/my-preferences">Edit learning interests and free time</Link>
        </p>
      </section>
    </div>
  );
}

// One page for your own details and, for administrators, the admin tools
function Profile() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const isAdmin = user.role === "ADMIN";
  const tab = isAdmin && Object.hasOwn(ADMIN_TABS, searchParams.get("tab")) ? searchParams.get("tab") : "profile";
  const Panel = tab === "profile" ? ProfileDetails : ADMIN_TABS[tab][1];

  return (
    <div className="account">
      {isAdmin && (
        <nav className="account-tabs" aria-label="Profile and admin">
          {[["profile", "Profile"], ...Object.entries(ADMIN_TABS).map(([key, [label]]) => [key, label])].map(
            ([key, label]) => (
              <Link
                key={key}
                to={key === "profile" ? "/my-profile" : `/my-profile?tab=${key}`}
                aria-current={tab === key ? "page" : undefined}
              >
                {label}
              </Link>
            )
          )}
        </nav>
      )}
      <Panel />
    </div>
  );
}

export default Profile;
