import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';

export default function DashboardLayout() {
  const [showMenu, setShowMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex min-vh-100">
      <aside className={`d-none d-md-block border-end bg-white app-sidebar${collapsed ? ' collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      </aside>

      <Offcanvas show={showMenu} onHide={() => setShowMenu(false)} className="d-md-none">
        <Offcanvas.Header closeButton><Offcanvas.Title>MediSlot</Offcanvas.Title></Offcanvas.Header>
        <Offcanvas.Body><Sidebar onNavigate={() => setShowMenu(false)} /></Offcanvas.Body>
      </Offcanvas>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <Topbar onMenuClick={() => setShowMenu(true)} />
        <main className="flex-grow-1 p-3 p-md-4 bg-light"><Outlet /></main>
      </div>
    </div>
  );
}
