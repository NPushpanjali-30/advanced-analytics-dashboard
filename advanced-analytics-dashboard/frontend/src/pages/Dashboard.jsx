import { useNavigate } from "react-router-dom";

import { supabase } from "../supabaseClient";

export default function Dashboard() {
  const navigate = useNavigate();

  async function logout() {
    await supabase.auth.signOut();

    navigate("/login");
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Dashboard</h2>

        <button>
          Overview
        </button>

        <button>
          Reports
        </button>

        <button>
          Team
        </button>

        <button>
          Analytics
        </button>

        <button onClick={logout}>
          Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="dashboard-content">
        <h1>
          Full Stack Analytics Dashboard
        </h1>

        <div className="kpi-grid">
          <div className="kpi-card">
            <h3>Total Users</h3>
            <h2>12.4K</h2>
          </div>

          <div className="kpi-card">
            <h3>Revenue</h3>
            <h2>$42K</h2>
          </div>

          <div className="kpi-card">
            <h3>Events</h3>
            <h2>98K</h2>
          </div>

          <div className="kpi-card">
            <h3>Conversion</h3>
            <h2>84%</h2>
          </div>
        </div>
      </div>
    </div>
  );
}