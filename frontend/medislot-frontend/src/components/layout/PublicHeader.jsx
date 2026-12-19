import { Navbar, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function PublicHeader() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/', { replace: true }); };

  return (
    <Navbar bg="white" className="border-bottom">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">MediSlot</Navbar.Brand>
        <div className="d-flex gap-2">
          {loading ? null : user ? (
            <>
              {!user.mustChangePassword && (
                <Button as={Link} to="/dashboard" size="sm" variant="primary">Dashboard</Button>
              )}
              <Button size="sm" variant="outline-secondary" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" size="sm" variant="outline-primary">Login</Button>
              <Button as={Link} to="/register" size="sm" variant="primary">Sign Up</Button>
            </>
          )}
        </div>
      </Container>
    </Navbar>
  );
}
