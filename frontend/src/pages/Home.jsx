import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  return (
    <div className="hero">
      <h1>Share your skills. Earn time credits.</h1>
      <p>
        One hour of help equals one credit. Teach what you know, learn what you
        need, with no money involved.
      </p>
      {!user && (
        <Link to="/register" className="btn">Get started</Link>
      )}
    </div>
  );
}

export default Home;