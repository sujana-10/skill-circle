import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <h2>Welcome, {user.name}</h2>
      <p className="muted">
        {user.email} · {user.role}
      </p>
      <p>Your skills, credits and sessions will appear here.</p>
    </div>
  );
}

export default Dashboard;