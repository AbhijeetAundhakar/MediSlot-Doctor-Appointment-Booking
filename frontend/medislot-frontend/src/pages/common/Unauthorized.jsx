import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Unauthorized() {
  const { logout } = useAuth();

  return (
    <Container className="py-5 text-center">
      <h1 className="h3">You are not allowed to open this page</h1>
      <div className="d-flex justify-content-center gap-2 mt-3">
        <Button as={Link} to="/dashboard" variant="primary">Go to my dashboard</Button>
        <Button variant="outline-secondary" onClick={logout}>Logout</Button>
      </div>
    </Container>
  );
}
