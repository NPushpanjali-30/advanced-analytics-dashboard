import { useNavigate } from "react-router-dom";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="hero">
      <div className="hero-box">
        <h1>
          Full Stack Analytics Dashboard
        </h1>

        <p>
          Realtime analytics dashboard using
          React + Supabase
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Launch Dashboard
          </button>

          <button
            className="secondary-btn"
            onClick={() =>
              navigate("/login")
            }
          >
            Login
          </button>

          <button
            className="secondary-btn"
            onClick={() =>
              navigate("/signup")
            }
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}