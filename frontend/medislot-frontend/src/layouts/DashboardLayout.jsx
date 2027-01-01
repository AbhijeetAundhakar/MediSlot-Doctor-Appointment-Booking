import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Brand from '../components/common/Brand';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import { useAuth } from '../hooks/useAuth';
import '../styles/shell.css';
import '../styles/portal.css';
import '../styles/patient.css';
import '../styles/doctor.css';
import '../styles/admin.css';
import '../styles/timings.css';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const closeMenu = () => setShowMenu(false);

  return (
    <div className="d-flex min-vh-100" data-role={user.role}>
      <aside className={`d-none d-md-block app-sidebar${collapsed ? ' collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} />
      </aside>

      <Offcanvas show={showMenu} onHide={closeMenu} className="d-md-none app-drawer" aria-label="Menu">
        <Offcanvas.Header closeButton closeVariant="white"><Brand to="/dashboard" /></Offcanvas.Header>
        <Offcanvas.Body className="p-0"><Sidebar onNavigate={closeMenu} /></Offcanvas.Body>
      </Offcanvas>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <Topbar
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((value) => !value)}
          onMenuClick={() => setShowMenu(true)}
        />
        <main className="flex-grow-1 app-main">
          <div className="app-content mx-auto"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}
