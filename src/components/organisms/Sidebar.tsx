import { NavLink } from "react-router-dom";
import { ShieldPlus, ChevronsUpDown } from "lucide-react";
import { NAV_ITEMS, NAV_SECTIONS } from "../../config/navigation";
import { Avatar } from "../atoms/Avatar";

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">
          <ShieldPlus size={20} />
        </div>
        <div>
          <div className="brand-name">Nomad MedPrice</div>
          <div className="brand-sub">Analytics · Nomad Insurance</div>
        </div>
      </div>

      <nav className="nav">
        {NAV_SECTIONS.map((section) => (
          <div key={section}>
            <div className="nav-section">{section}</div>
            {NAV_ITEMS.filter((item) => item.section === section).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    "nav-item" + (isActive ? " active" : "")
                  }
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-foot">
        <div className="user-chip">
          <Avatar name="Алия Нурғали" />
          <div className="flex-1" style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Алия Нурғали</div>
            <div className="dim" style={{ fontSize: 11 }}>
              Менеджер по партнёрам
            </div>
          </div>
          <ChevronsUpDown size={15} className="dim" />
        </div>
      </div>
    </aside>
  );
}
