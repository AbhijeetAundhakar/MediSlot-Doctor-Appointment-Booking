import { Nav } from 'react-bootstrap';
import { NavLink } from 'react-router-dom';
import { ROLE_LABEL } from '../../constants/roles';
import { MENU } from '../../config/menuConfig';
import { useAuth } from '../../hooks/useAuth';
import Avatar from '../common/Avatar';
import Brand from '../common/Brand';

// The same sidebar for every role. Only the menu items differ.
export default function Sidebar({ onNavigate, collapsed = false }) {
  const { user } = useAuth();
  const labelClass = collapsed ? 'visually-hidden' : undefined;

  return (
    <div className="side-body">
      <div className="side-brand d-none d-md-flex">
        <Brand to="/dashboard" compact={collapsed} />
      </div>

      <Nav as="nav" className="side-nav" aria-label="Main menu">
        {(MENU[user.role] ?? []).map(({ icon: Icon, label, path, end }) => (
          <Nav.Link key={path} as={NavLink} to={path} end={end} onClick={onNavigate} title={label} className="side-link">
            <Icon size={20} aria-hidden="true" />
            <span className={labelClass}>{label}</span>
          </Nav.Link>
        ))}
      </Nav>

      <div className="side-user" title={user.fullName}>
        <Avatar name={user.fullName} />
        <div className={collapsed ? 'visually-hidden' : 'min-w-0'}>
          <strong className="text-truncate">{user.fullName}</strong>
          <span>{ROLE_LABEL[user.role]}</span>
        </div>
      </div>
    </div>
  );
}
