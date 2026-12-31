import { Routes, Route, Navigate, generatePath, useLocation, useParams } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Browse from "./pages/Browse";
import SkillForm from "./pages/SkillForm";
import Credits from "./pages/Credits";
import Sessions from "./pages/Sessions";
import RequestSession from "./pages/RequestSession";
import ReviewForm from "./pages/ReviewForm";
import DisputeForm from "./pages/DisputeForm";
import MatchingProfile from "./pages/MatchingProfile";
import Recommended from "./pages/Recommended";
import Profile from "./pages/Profile";

const MOVED = [
  ["/browse", "/browse-skills"],
  ["/credits", "/credit-history"],
  ["/recommended", "/recommended-skills"],
  ["/sessions", "/my-sessions"],
  ["/profile", "/my-profile"],
  ["/matching/profile", "/my-preferences"],
  ["/skills/new", "/skills/offer"],
  ["/request/:skillId", "/request-session/:skillId"],
  ["/review/:sessionId", "/leave-review/:sessionId"],
  ["/dispute/:sessionId", "/report-problem/:sessionId"],
];

// Forwards to the new address, carrying over the id and any ?query
function Moved({ to }) {
  const params = useParams();
  const { search } = useLocation();
  return <Navigate to={generatePath(to, params) + search} replace />;
}

function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/browse-skills" element={<Browse />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skills/offer"
            element={
              <ProtectedRoute>
                <SkillForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skills/:id/edit"
            element={
              <ProtectedRoute>
                <SkillForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/credit-history"
            element={
              <ProtectedRoute>
                <Credits />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-sessions"
            element={
              <ProtectedRoute>
                <Sessions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/request-session/:skillId"
            element={
              <ProtectedRoute>
                <RequestSession />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leave-review/:sessionId"
            element={
              <ProtectedRoute>
                <ReviewForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/report-problem/:sessionId"
            element={
              <ProtectedRoute>
                <DisputeForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-preferences"
            element={
              <ProtectedRoute>
                <MatchingProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recommended-skills"
            element={
              <ProtectedRoute>
                <Recommended />
              </ProtectedRoute>
            }
          />
          <Route path="/admin/disputes" element={<Navigate to="/my-profile?tab=disputes" replace />} />
          {/* Old addresses forward to the new ones, so saved bookmarks keep working */}
          {MOVED.map(([from, to]) => (
            <Route key={from} path={from} element={<Moved to={to} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;