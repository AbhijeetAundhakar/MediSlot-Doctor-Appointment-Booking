import { Navbar, Button, Badge, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <Navbar bg="white" className="border-bottom px-3">
      <Button variant="outline-secondary" size="sm" className="d-md-none me-2" onClick={onMenuClick}>☰</Button>
      <Navbar.Brand as={Link} to="/dashboard" className="fw-bold">MediSlot</Navbar.Brand>
      <div className="ms-auto d-flex align-items-center gap-2">
        <span className="d-none d-sm-inline">{user.fullName}</span>
        <Badge bg="secondary">{user.role}</Badge>
        <Dropdown align="end">
          <Dropdown.Toggle size="sm" variant="outline-secondary" id="account-menu">Account</Dropdown.Toggle>
          <Dropdown.Menu>
            <Dropdown.Item as={Link} to="/change-password">Change password</Dropdown.Item>
            <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>
    </Navbar>
  );
}
