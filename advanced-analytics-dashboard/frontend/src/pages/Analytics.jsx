import { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";
import { supabase } from "../supabaseClient";
import toast, { Toaster } from "react-hot-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import Spinner from "../components/Spinner";
import "../components/Spinner.css";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#a855f7"];

export default function Analytics() {
  const [data,    setData]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("All");
  const chartRef = useRef();

  useEffect(() => { fetchData(); }, []);

  async function fetchData() {
    setLoading(true);
    const { data, error } = await supabase
      .from("analytics")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) toast.error("Failed to load analytics");
    else setData(data);
    setLoading(false);
  }

  const filtered = filter === "3 Months"  ? data.slice(-3)
                 : filter === "Last Month" ? data.slice(-1)
                 : data;

  const pieData = filtered.map((d) => ({ name: d.month, value: d.revenue }));

  async function exportPDF() {
    toast.loading("Generating PDF...");
    const canvas  = await html2canvas(chartRef.current);
    const imgData = canvas.toDataURL("image/png");
    const pdf     = new jsPDF("landscape");
    pdf.setFontSize(18);
    pdf.text("Analytics Report", 14, 20);
    pdf.setFontSize(11);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 28);
    pdf.addImage(imgData, "PNG", 10, 35, 270, 120);
    pdf.save("analytics-report.pdf");
    toast.dismiss();
    toast.success("PDF exported!");
  }

  if (loading) {
    return (
      <Layout title="Analytics">
        <Spinner text="Loading analytics..." />
      </Layout>
    );
  }

  return (
    <Layout title="Analytics">
      <Toaster position="top-right" />

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.2rem" }}>
        <h2 style={{ margin: 0 }}>Analytics Overview</h2>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          {["All", "3 Months", "Last Month"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding: "0.4rem 0.9rem", borderRadius: "20px",
                border: "1px solid #e5e7eb",
                background: filter === f ? "#6366f1" : "white",
                color: filter === f ? "white" : "#6b7280",
                cursor: "pointer", fontSize: "0.8rem",
              }}
            >{f}</button>
          ))}
          <button onClick={exportPDF}
            style={{
              padding: "0.4rem 1rem", background: "#ef4444",
              color: "white", border: "none", borderRadius: "8px",
              cursor: "pointer", fontSize: "0.85rem",
            }}
          >Export PDF</button>
        </div>
      </div>

      {/* Charts */}
      <div ref={chartRef}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>

          <div style={card}>
            <h4 style={cardTitle}>Revenue Chart</h4>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filtered}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" /><YAxis /><Tooltip />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={card}>
            <h4 style={cardTitle}>User Growth</h4>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filtered}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" /><YAxis /><Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={card}>
            <h4 style={cardTitle}>Revenue by Month</h4>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend /><Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={card}>
            <h4 style={cardTitle}>Events Overview</h4>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filtered}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" /><YAxis /><Tooltip />
                  <Bar dataKey="events" fill="#f59e0b" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </Layout>
  );
}

const card = {
  background: "#fff", padding: "1.2rem",
  borderRadius: "12px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
};
const cardTitle = { margin: "0 0 0.8rem 0", fontSize: "0.95rem", color: "#111" };