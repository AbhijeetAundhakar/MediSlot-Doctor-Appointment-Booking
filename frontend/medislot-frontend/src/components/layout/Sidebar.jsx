import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { ROLE_LABEL } from '../../constants/roles';
import { MENU } from '../../config/menuConfig';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import Brand from '../common/Brand';

export default function Sidebar({ onNavigate, collapsed = false }) {
  const { user } = useAuth();
  const alignment = collapsed ? 'justify-content-center' : '';

  return (
    <div className="d-flex flex-column h-100">
      <div className={`d-none d-md-flex align-items-center app-topbar px-3 ${alignment}`}>
        <Brand to="/dashboard" compact={collapsed} />
      </div>

      <Nav as="nav" className="flex-column flex-nowrap gap-1 p-3 flex-grow-1 overflow-auto" aria-label="Main menu">
        {(MENU[user.role] ?? []).map(({ icon: Icon, label, path, end }) => (
          <Nav.Link
            key={path}
            as={NavLink}
            to={path}
            end={end}
            onClick={onNavigate}
            title={label}
            className={`side-link ${alignment}`}
          >
            <Icon size={20} className="flex-shrink-0" aria-hidden="true" />
            <span className={collapsed ? 'visually-hidden' : undefined}>{label}</span>
          </Nav.Link>
        ))}
      </Nav>

      <div className={`d-flex align-items-center gap-2 p-3 border-top ${alignment}`} title={user.fullName}>
        <Avatar name={user.fullName} />
        {!collapsed && (
          <div className="min-w-0">
            <div className="fw-semibold text-truncate">{user.fullName}</div>
            <div className="small text-secondary">{ROLE_LABEL[user.role]}</div>
          </div>
        )}
      </div>
    </div>
  );
}
