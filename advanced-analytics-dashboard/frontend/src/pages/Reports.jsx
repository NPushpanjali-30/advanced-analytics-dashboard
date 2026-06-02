import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { supabase } from "../supabaseClient";
import toast, { Toaster } from "react-hot-toast";
import { FilePlus, Trash2, Download } from "lucide-react";
import Spinner from "../components/Spinner";
import "../components/Spinner.css";
import "./Reports.css";

export default function Reports() {
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [adding,  setAdding]    = useState(false);
  const [title,   setTitle]     = useState("");
  const [date,    setDate]      = useState(new Date().toISOString().split("T")[0]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchReports(); }, []);

  async function fetchReports() {
    setLoading(true);
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) toast.error("Failed to load reports");
    else setReports(data);
    setLoading(false);
  }

  async function addReport() {
    if (!title.trim()) { toast.error("Please enter a report title"); return; }
    setAdding(true);

    const { data, error } = await supabase
      .from("reports")
      .insert([{ title: title.trim(), date }])
      .select()
      .single();

    if (error) {
      toast.error("Failed to add report: " + error.message);
    } else {
      setReports([data, ...reports]);
      toast.success("Report added!");
      setTitle("");
      setDate(new Date().toISOString().split("T")[0]);
      setShowForm(false);
    }
    setAdding(false);
  }

  async function deleteReport(id, reportTitle) {
    if (!window.confirm(`Delete "${reportTitle}"?`)) return;
    const { error } = await supabase.from("reports").delete().eq("id", id);
    if (error) toast.error("Failed to delete report");
    else {
      setReports(reports.filter((r) => r.id !== id));
      toast.success("Report deleted");
    }
  }

  function exportCSV() {
    const csv = [["Title", "Date"], ...reports.map((r) => [r.title, r.date])]
      .map((e) => e.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = window.URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = "reports.csv"; a.click();
    toast.success("CSV exported!");
  }

  return (
    <Layout title="Reports">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="reports-header">
        <h2>Reports</h2>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            <FilePlus size={16} />
            {showForm ? "Cancel" : "+ Add Report"}
          </button>
          <button className="btn-secondary" onClick={exportCSV}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="report-form">
          <input
            className="report-input"
            placeholder="Report title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addReport()}
            autoFocus
          />
          <input
            className="report-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button className="btn-primary" onClick={addReport} disabled={adding}>
            {adding ? (
              <><span className="spinner-inline" /> Saving...</>
            ) : "Save Report"}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="report-stats">
        <div className="report-stat-card">
          <span>Total Reports</span>
          <h2>{loading ? <span className="spinner-card" /> : reports.length}</h2>
        </div>
        <div className="report-stat-card">
          <span>Latest Report</span>
          <p>{loading ? "Loading..." : reports[0]?.title || "—"}</p>
        </div>
        <div className="report-stat-card">
          <span>Export</span>
          <p>CSV Enabled</p>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <Spinner text="Loading reports..." />
      ) : reports.length === 0 ? (
        <div className="empty-state">
          No reports yet. Click "+ Add Report" to create one.
        </div>
      ) : (
        <div className="report-table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>{r.title}</td>
                  <td>{r.date}</td>
                  <td>
                    <button
                      className="delete-report-btn"
                      onClick={() => deleteReport(r.id, r.title)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}