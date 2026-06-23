import { NavLink, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useEffect, useState } from "react";
import { LayoutDashboard, FileText, Users, BarChart2, LogOut, Moon, Sun, UserCircle } from "lucide-react";
import { useTheme } from "../App";

export default function Sidebar() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const { dark, setDark } = useTheme();

  useEffect(() => {
    async function fetchProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // REAL (disabled):
        // const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
        // setProfile(data || { email: user.email });

        // DEMO: use session user directly
        setProfile({ email: user.email, full_name: user.user_metadata?.full_name || "", avatar_url: "" });
      }
    }
    fetchProfile();
  }, []);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const initial = profile?.email?.charAt(0).toUpperCase() || "U";

  return (
    <div className="sidebar">
      <div>
        <h3 style={{ padding: "20px" }}>Dashboard</h3>

        <NavLink to="/overview"   className={({ isActive }) => isActive ? "active" : ""}><LayoutDashboard size={16} /> Overview</NavLink>
        <NavLink to="/reports"    className={({ isActive }) => isActive ? "active" : ""}><FileText size={16} /> Reports</NavLink>
        <NavLink to="/team"       className={({ isActive }) => isActive ? "active" : ""}><Users size={16} /> Team</NavLink>
        <NavLink to="/analytics"  className={({ isActive }) => isActive ? "active" : ""}><BarChart2 size={16} /> Analytics</NavLink>
        <NavLink to="/profile"    className={({ isActive }) => isActive ? "active" : ""}><UserCircle size={16} /> Profile</NavLink>
      </div>

      <div className="sidebar-bottom">
        <button className="dark-toggle" onClick={() => setDark(!dark)}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
          {dark ? "Light Mode" : "Dark Mode"}
        </button>

        {profile && (
          <div className="sidebar-profile">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} className="sidebar-avatar-img" alt="avatar" />
            ) : (
              <div className="sidebar-avatar">{initial}</div>
            )}
            <div className="sidebar-user-info">
              <p className="sidebar-name">{profile.full_name || "Demo User"}</p>
              <p className="sidebar-email">{profile.email}</p>
            </div>
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
}