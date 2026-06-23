import { Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

export default function Topbar({ title }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();

    // REAL (disabled) — Supabase realtime:
    // const reportSub = supabase.channel("reports-channel")
    //   .on("postgres_changes", { event: "INSERT", schema: "public", table: "reports" }, ...)
    //   .subscribe();
    // const teamSub = supabase.channel("team-channel")
    //   .on("postgres_changes", { event: "INSERT", schema: "public", table: "team_members" }, ...)
    //   .subscribe();
    // return () => { supabase.removeChannel(reportSub); supabase.removeChannel(teamSub); };

    // DEMO: no-op cleanup
    return () => {};
  }, []);

  async function fetchNotifications() {
    const { data: reports } = await supabase
      .from("reports")
      .select("id, title, created_at")
      .order("created_at", { ascending: false })
      .limit(3);

    if (reports) {
      setNotifications(reports.map((r) => ({
        id: r.id,
        text: `Report: ${r.title}`,
        time: new Date(r.created_at).toLocaleDateString(),
      })));
    }
  }

  return (
    <div className="topbar">
      <h2>{title}</h2>
      <div className="topbar-right">
        <div className="notif-wrapper">
          <button className="notif-btn" onClick={() => setOpen(!open)}>
            <Bell size={20} />
            {notifications.length > 0 && (
              <span className="notif-badge">{notifications.length}</span>
            )}
          </button>

          {open && (
            <div className="notif-dropdown">
              <h4>Notifications</h4>
              {notifications.length === 0 ? (
                <p style={{ color: "#9ca3af", fontSize: "0.85rem" }}>No notifications</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="notif-item">
                    <p>{n.text}</p>
                    <span>{n.time}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        <div className="avatar" />
      </div>
    </div>
  );
}