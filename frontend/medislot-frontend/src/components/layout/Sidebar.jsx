import { Button, Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { MENU } from '../../config/menuConfig';

function initials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function Sidebar({ onNavigate, collapsed = false, onToggle }) {
  const { user } = useAuth();

  return (
    <div className="d-flex flex-column h-100">
      <div className={`d-flex align-items-center gap-2 p-3 border-bottom ${collapsed ? 'justify-content-center' : ''}`}>
        <div
          className="app-avatar rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-semibold"
          title={user.fullName}
        >
          {initials(user.fullName)}
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{user.fullName}</div>
            <div className="small text-muted">{user.role}</div>
          </div>
        )}
      </div>

      {onToggle && (
        <div className="p-2 border-bottom">
          <Button
            variant="outline-secondary"
            size="sm"
            className="w-100"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Minimize sidebar'}
          >
            {collapsed ? '»' : '« Minimize'}
          </Button>
        </div>
      )}

      <Nav className="flex-column p-2">
        {(MENU[user.role] ?? []).map((item) => (
          <Nav.Link
            key={item.path}
            as={NavLink}
            to={item.path}
            end={item.end}
            onClick={onNavigate}
            title={item.label}
            className={collapsed ? 'text-center px-1' : undefined}
          >
            {collapsed ? item.label.charAt(0) : item.label}
          </Nav.Link>
        ))}
      </Nav>
    </div>
  );
}
