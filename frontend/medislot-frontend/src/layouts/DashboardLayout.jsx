import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import { useAuth } from '../hooks/useAuth';

export default function DashboardLayout() {
  const { user } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex min-vh-100" data-role={user.role}>
      <aside className={`d-none d-md-block border-end bg-white app-sidebar${collapsed ? ' collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} />
      </aside>

      <Offcanvas show={showMenu} onHide={() => setShowMenu(false)} className="d-md-none" data-role={user.role}>
        <Offcanvas.Header closeButton><Offcanvas.Title>MediSlot</Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body className="p-0"><Sidebar onNavigate={() => setShowMenu(false)} /></Offcanvas.Body>
      </Offcanvas>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <Topbar
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed((value) => !value)}
          onMenuClick={() => setShowMenu(true)}
        />
        <main className="flex-grow-1 p-3 p-md-4">
          <div className="app-content mx-auto"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}
