import { Button, Container, Navbar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Brand from '../common/Brand';

export default function PublicHeader() {
  const { user, loading, logout } = useAuth();

  return (
    <Navbar bg="white" className="app-topbar border-bottom">
      <Container>
        <Brand to="/" />
        <div className="d-flex gap-2">
          {loading ? null : user ? (
            <>
              {!user.mustChangePassword && (
                <Button as={Link} to="/dashboard" variant="primary">Dashboard</Button>
              )}
              <Button variant="outline-secondary" onClick={logout}>Logout</Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="outline-primary">Login</Button>
              <Button as={Link} to="/register" variant="primary">Sign Up</Button>
            </>
          )}
        </div>
      </Container>
    </Navbar>
  );
}
