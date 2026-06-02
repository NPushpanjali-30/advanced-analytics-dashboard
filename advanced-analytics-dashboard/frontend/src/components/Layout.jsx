import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "./Layout.css";

export default function Layout({ title, children }) {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main">
        <Topbar title={title} />
        <div className="page">{children}</div>
      </div>
    </div>
  );
}