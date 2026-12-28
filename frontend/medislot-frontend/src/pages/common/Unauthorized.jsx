import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../hooks/useAuth';

export default function Unauthorized() {
  const { logout } = useAuth();

  return (
    <Container className="py-5">
      <EmptyState
        icon={ShieldAlert}
        title="You are not allowed to open this page"
        message="Your account does not have access to it."
        action={(
          <div className="d-flex justify-content-center gap-2">
            <Button as={Link} to="/dashboard">Go to my dashboard</Button>
            <Button variant="outline-secondary" onClick={logout}>Logout</Button>
          </div>
        )}
      />
    </Container>
  );
}
