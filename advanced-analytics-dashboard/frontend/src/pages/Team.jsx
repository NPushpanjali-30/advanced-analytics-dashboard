import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { supabase } from "../supabaseClient";
import toast, { Toaster } from "react-hot-toast";
import { UserPlus, Trash2, Search, Shield, Users, User } from "lucide-react";
import Spinner from "../components/Spinner";
import "../components/Spinner.css";
import "./Team.css";

const ROLES = ["user", "manager", "admin"];

function getRoleColor(role) {
  switch (role) {
    case "admin":   return { bg: "#6366f1", light: "#eef2ff" };
    case "manager": return { bg: "#f59e0b", light: "#fffbeb" };
    case "user":    return { bg: "#10b981", light: "#ecfdf5" };
    default:        return { bg: "#6b7280", light: "#f9fafb" };
  }
}

function getRoleIcon(role) {
  switch (role) {
    case "admin":   return <Shield size={11} />;
    case "manager": return <Users size={11} />;
    default:        return <User size={11} />;
  }
}

function getAvatarColor(role) {
  switch (role) {
    case "admin":   return "#6366f1";
    case "manager": return "#f59e0b";
    default:        return "#10b981";
  }
}

export default function Team() {
  const [members,    setMembers]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [name,       setName]       = useState("");
  const [email,      setEmail]      = useState("");
  const [role,       setRole]       = useState("user");
  const [adding,     setAdding]     = useState(false);
  const [filterRole, setFilterRole] = useState("all");

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      toast.error("Failed to load team members");
    } else {
      setMembers(data);
    }
    setLoading(false);
  }

  async function addMember() {
    if (!name || !email) {
      toast.error("Please enter both name and email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }

    const existing = members.find(
      (m) => m.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (existing) {
      toast.error("Member with this email already exists");
      return;
    }

    setAdding(true);

    const { data, error } = await supabase
      .from("team_members")
      .insert([{ full_name: name.trim(), email: email.trim(), role }])
      .select()
      .single();

    if (error) {
      toast.error("Failed to add member: " + error.message);
    } else {
      setMembers([...members, data]);
      toast.success(`${name} added as ${role}!`);
      setName("");
      setEmail("");
      setRole("user");
    }
    setAdding(false);
  }

  async function changeRole(id, newRole, memberName) {
    const { error } = await supabase
      .from("team_members")
      .update({ role: newRole })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update role");
    } else {
      setMembers(members.map((m) => m.id === id ? { ...m, role: newRole } : m));
      toast.success(`${memberName} is now ${newRole}`);
    }
  }

  async function deleteMember(id, memberName) {
    const confirm = window.confirm(`Remove ${memberName} from team?`);
    if (!confirm) return;

    const { error } = await supabase
      .from("team_members")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to remove member");
    } else {
      setMembers(members.filter((m) => m.id !== id));
      toast.success(`${memberName} removed`);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") addMember();
  }

  const filtered = members.filter((m) => {
    const matchSearch =
      m.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      m.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "all" || m.role === filterRole;
    return matchSearch && matchRole;
  });

  return (
    <Layout title="Team">
      <Toaster position="top-right" />

      {/* Search + Add */}
      <div className="team-toolbar">
        <div className="team-toolbar-top">
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search member..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="role-filter-btns">
            {["all", "admin", "manager", "user"].map((r) => (
              <button
                key={r}
                className={`role-filter-btn ${filterRole === r ? "active" : ""}`}
                onClick={() => setFilterRole(r)}
                style={filterRole === r && r !== "all"
                  ? { background: getRoleColor(r).bg, color: "white", borderColor: getRoleColor(r).bg }
                  : {}
                }
              >
                {r === "all" ? "All" : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="invite-row">
          <input
            className="team-input"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <input
            className="team-input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <select
            className="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </option>
            ))}
          </select>
          <button className="invite-btn" onClick={addMember} disabled={adding}>
            {adding ? (
              <><span className="spinner-inline" /> Adding...</>
            ) : (
              <><UserPlus size={16} /> Invite Member</>
            )}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="team-stats">
        <div className="team-stat-card" style={{ borderTop: "3px solid #6b7280" }}>
          <span>Total Members</span>
          <h2>{loading ? <span className="spinner-card" /> : members.length}</h2>
        </div>
        <div className="team-stat-card" style={{ borderTop: "3px solid #6366f1" }}>
          <span>Admins</span>
          <h2>{loading ? <span className="spinner-card" /> : members.filter((m) => m.role === "admin").length}</h2>
          <p className="stat-desc">Full access</p>
        </div>
        <div className="team-stat-card" style={{ borderTop: "3px solid #f59e0b" }}>
          <span>Managers</span>
          <h2>{loading ? <span className="spinner-card" /> : members.filter((m) => m.role === "manager").length}</h2>
          <p className="stat-desc">Limited access</p>
        </div>
        <div className="team-stat-card" style={{ borderTop: "3px solid #10b981" }}>
          <span>Users</span>
          <h2>{loading ? <span className="spinner-card" /> : members.filter((m) => m.role === "user").length}</h2>
          <p className="stat-desc">Read only</p>
        </div>
      </div>

      {/* Members Grid */}
      {loading ? (
        <Spinner text="Loading team members..." />
      ) : filtered.length === 0 ? (
        <div className="team-empty">
          <p>No members found.</p>
        </div>
      ) : (
        <div className="team-grid">
          {filtered.map((m) => (
            <div key={m.id} className="team-card">
              <div className="team-card-header">
                <div
                  className="member-avatar"
                  style={{ background: getAvatarColor(m.role) }}
                >
                  {(m.full_name || m.email)?.[0]?.toUpperCase()}
                </div>
                <button
                  className="delete-btn"
                  onClick={() => deleteMember(m.id, m.full_name || m.email)}
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <h3 className="member-name">{m.full_name || "—"}</h3>
              <p className="member-email">{m.email}</p>

              <div className="member-footer">
                <span
                  className="role-badge"
                  style={{
                    background: getRoleColor(m.role).light,
                    color: getRoleColor(m.role).bg,
                    border: `1px solid ${getRoleColor(m.role).bg}`,
                  }}
                >
                  {getRoleIcon(m.role)}
                  {m.role || "user"}
                </span>

                <select
                  className="role-change-select"
                  value={m.role}
                  onChange={(e) => changeRole(m.id, e.target.value, m.full_name)}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r.charAt(0).toUpperCase() + r.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}