import { Button, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ChevronDown, KeyRound, LogOut, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { todayIso } from '../../utils/dateRules';
import { formatLongDate } from '../../utils/formatters';
import Avatar from '../common/Avatar';
import Brand from '../common/Brand';

export default function Topbar({ collapsed, onToggleSidebar, onMenuClick }) {
  const { user, logout } = useAuth();
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <header className="app-topbar">
      <Button variant="quiet" className="topbar-icon d-md-none" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={22} aria-hidden="true" />
      </Button>
      <Button
        variant="quiet"
        className="topbar-icon d-none d-md-inline-flex"
        onClick={onToggleSidebar}
        aria-label={collapsed ? 'Expand sidebar' : 'Minimize sidebar'}
      >
        <ToggleIcon size={20} aria-hidden="true" />
      </Button>
      <div className="d-flex d-md-none"><Brand to="/dashboard" /></div>
      <span className="topbar-date d-none d-md-inline">{formatLongDate(todayIso())}</span>

      <Dropdown align="end" className="ms-auto">
        <Dropdown.Toggle variant="quiet" className="topbar-account" id="account-menu">
          <Avatar name={user.fullName} />
          <ChevronDown size={16} aria-hidden="true" />
          <span className="visually-hidden">Account menu</span>
        </Dropdown.Toggle>
        <Dropdown.Menu className="topbar-menu">
          <Dropdown.Item as={Link} to="/change-password">
            <KeyRound size={17} aria-hidden="true" /> Change password
          </Dropdown.Item>
          <Dropdown.Item onClick={logout}>
            <LogOut size={17} aria-hidden="true" /> Logout
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </header>
  );
}
