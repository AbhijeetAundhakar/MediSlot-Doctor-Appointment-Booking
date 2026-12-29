import { Button, Dropdown, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { KeyRound, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ROLE_LABEL } from '../../constants/roles';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import Brand from '../common/Brand';

export default function Topbar({ collapsed, onToggleSidebar, onMenuClick }) {
  const { user, logout } = useAuth();
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <Navbar bg="white" className="app-topbar border-bottom px-3 px-md-4 gap-2">
      <Button variant="light" className="d-md-none" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} aria-hidden="true" />
      </Button>
      <Button
        variant="light"
        className="d-none d-md-inline-block"
        onClick={onToggleSidebar}
        aria-label={collapsed ? 'Expand sidebar' : 'Minimize sidebar'}
      >
        <ToggleIcon size={20} aria-hidden="true" />
      </Button>
      <div className="d-md-none"><Brand to="/dashboard" /></div>

      <div className="ms-auto d-flex align-items-center gap-3">
        <span className="badge rounded-pill accent-chip d-none d-sm-inline">{ROLE_LABEL[user.role]}</span>
        <Dropdown align="end">
          <Dropdown.Toggle variant="light" className="d-flex align-items-center gap-2 bg-white border-0 p-1" id="account-menu">
            <Avatar name={user.fullName} />
            <span className="d-none d-lg-inline">{user.fullName}</span>
            <span className="visually-hidden">Account menu</span>
          </Dropdown.Toggle>
          <Dropdown.Menu className="shadow-sm">
            <Dropdown.Item as={Link} to="/change-password" className="d-flex align-items-center gap-2 py-2">
              <KeyRound size={16} aria-hidden="true" /> Change password
            </Dropdown.Item>
            <Dropdown.Item onClick={logout} className="d-flex align-items-center gap-2 py-2">
              <LogOut size={16} aria-hidden="true" /> Logout
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </Navbar>
  );
}
