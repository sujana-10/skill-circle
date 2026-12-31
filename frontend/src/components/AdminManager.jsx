import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

// Admin panel: lists every user and gives or takes away administrator access
function AdminManager() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    apiRequest("/admin/users")
      .then(setUsers)
      .catch((err) => setError(err.message));
  }, []);

  async function toggleAdmin(user) {
    const remove = user.role === "ADMIN";
    const question = remove
      ? `Remove administrator access from ${user.name} (${user.email})?`
      : `Make ${user.name} (${user.email}) an administrator? They will be able to resolve disputes, edit categories and add or remove other administrators.`;
    if (!window.confirm(question)) return;
    setError("");
    setDone("");
    setBusyId(user.id);
    try {
      const saved = await apiRequest(`/admin/users/${user.id}/admin`, {
        method: remove ? "DELETE" : "POST",
      });
      setUsers((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
      setDone(remove ? `${saved.name} is no longer an administrator.` : `${saved.name} is now an administrator.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const term = search.trim().toLowerCase();
  const shown = users.filter(
    (u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
  );
  const adminCount = users.filter((u) => u.role === "ADMIN").length;

  return (
    <section className="panel">
      <h2>Users</h2>
      <p className="muted">
        {users.length} {users.length === 1 ? "user" : "users"}, {adminCount} {adminCount === 1 ? "administrator" : "administrators"}
      </p>
      <input
        type="search"
        aria-label="Search users"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error && <p className="error" role="alert">{error}</p>}
      {done && <p className="success" role="status">{done}</p>}
      <ul className="user-list">
        {shown.map((u) => (
          <li key={u.id}>
            <div>
              <strong>{u.name}</strong>
              {u.role === "ADMIN" && <span className="badge">Admin</span>}
              <span className="muted">{u.email}</span>
            </div>
            {u.id === me.id ? (
              <span className="muted">You</span>
            ) : (
              <button
                type="button"
                className={`btn btn-sm ${u.role === "ADMIN" ? "btn-danger" : "btn-secondary"}`}
                disabled={busyId === u.id}
                onClick={() => toggleAdmin(u)}
              >
                {u.role === "ADMIN" ? "Remove admin" : "Make admin"}
              </button>
            )}
          </li>
        ))}
      </ul>
      {users.length > 0 && shown.length === 0 && <p className="muted">No user matches that search.</p>}
    </section>
  );
}

export default AdminManager;
