import Layout from "../components/Layout";
import "./Overview.css";
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import toast, { Toaster } from "react-hot-toast";
import Spinner from "../components/Spinner";
import "../components/Spinner.css";
import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const FILTERS = ["All", "3 Months", "Last Month"];

export default function Overview() {
  const today = new Date().toDateString();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    const { data, error } = await supabase
      .from("analytics")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      toast.error("Failed to load analytics data");
    } else {
      setData(data);
      toast.success("Data loaded!");
    }
    setLoading(false);
  }

  const filteredData = filter === "Last Month"
    ? data.slice(-1)
    : filter === "3 Months"
    ? data.slice(-3)
    : data;

  const latest = data[data.length - 1] || {};
  const prev   = data[data.length - 2] || {};

  function trendPct(curr, prev) {
    if (!prev || prev === 0) return null;
    const pct = (((curr - prev) / prev) * 100).toFixed(0);
    return pct > 0 ? `↑ ${pct}%` : `↓ ${Math.abs(pct)}%`;
  }

  const kpis = [
    { label: "👥 Users",   value: latest.users?.toLocaleString(),     trend: trendPct(latest.users, prev.users),     cls: "blue"   },
    { label: "🤑 Revenue", value: `$${latest.revenue?.toLocaleString()}`, trend: trendPct(latest.revenue, prev.revenue), cls: "green"  },
    { label: "⚡ Events",  value: latest.events?.toLocaleString(),    trend: trendPct(latest.events, prev.events),   cls: "orange" },
    { label: "📈 Growth",  value: `${latest.growth}%`,                trend: trendPct(latest.growth, prev.growth),  cls: "purple" },
  ];

  // Full page spinner on first load
  if (loading) {
    return (
      <Layout title={`Overview - ${today}`}>
        <Spinner text="Loading dashboard data..." />
      </Layout>
    );
  }

  return (
    <Layout title={`Overview - ${today}`}>
      <Toaster position="top-right" />

      {/* KPI Cards */}
      <div className="kpi-grid">
        {kpis.map((k) => (
          <div key={k.label} className={`kpi ${k.cls}`}>
            <span>{k.label}</span>
            <h2>{k.value}</h2>
            {k.trend && (
              <p className={`trend ${k.trend.startsWith("↑") ? "up" : "down"}`}>
                {k.trend} vs last month
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="chart-box">
        <div className="chart-header">
          <h3>Analytics Overview</h3>
          <div className="filter-btns">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? "active" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={filteredData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fill: "#6b7280" }} />
              <YAxis tick={{ fill: "#6b7280" }} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
              <Legend />
              <Area type="monotone" dataKey="users"   stroke="#6366f1" strokeWidth={2} fill="url(#colorUsers)"   />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#colorRevenue)" />
              <Area type="monotone" dataKey="events"  stroke="#f59e0b" strokeWidth={2} fill="url(#colorEvents)"  />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}