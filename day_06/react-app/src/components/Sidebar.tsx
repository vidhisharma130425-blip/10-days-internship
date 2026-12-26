import { BarChart3, LayoutDashboard, Settings, Sparkles, Users } from 'lucide-react';

interface SidebarProps {
  employeeCount: number;
}

export function Sidebar({ employeeCount }: SidebarProps) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="Staffbook home">
        <span className="brand-mark">S</span>
        <span>staffbook</span>
      </a>

      <nav className="main-nav" aria-label="Primary navigation">
        <p className="nav-label">Workspace</p>
        <a className="nav-item active" href="#overview"><LayoutDashboard size={17} />Overview</a>
        <a className="nav-item" href="#directory"><Users size={17} />Directory <span className="nav-count">{String(employeeCount).padStart(2, '0')}</span></a>
        <a className="nav-item" href="#insights"><BarChart3 size={17} />Insights</a>
        <a className="nav-item" href="#settings"><Settings size={17} />Settings</a>
      </nav>

      <div className="sidebar-bottom">
        <div className="tip-card">
          <Sparkles size={18} />
          <strong>People ops, kept current</strong>
          <p>A clear view of who is doing what.</p>
        </div>
        <div className="user-chip">
          <span className="avatar avatar-amber avatar-small">V</span>
          <span><strong>Vidhi Shah</strong><small>Administrator</small></span>
          <button className="icon-button" aria-label="Open account menu">•••</button>
        </div>
      </div>
    </aside>
  );
}
