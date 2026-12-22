import React from "react";
import {
  HeartPulse,
  LayoutDashboard,
  Pill,
  PlusCircle,
  ClipboardList,
  LogOut
} from "lucide-react";

function Sidebar({ page, setPage, onLogout }) {
  const menu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "add", label: "Add Medicine", icon: PlusCircle },
    { id: "list", label: "Medicine List", icon: ClipboardList }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <HeartPulse size={27} />
        </div>
        <div>
          <h2>MEDICARE</h2>
          <span>HEALTHCARE</span>
        </div>
      </div>

      <div className="menu-heading">MENU</div>

      <nav className="side-menu">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`menu-item ${page === item.id ? "active" : ""}`}
              onClick={() => setPage(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="health-card">
          <Pill size={24} />
          <p>Stay healthy!</p>
          <small>Take your medicines on time.</small>
        </div>

        <button className="logout-btn" onClick={onLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;