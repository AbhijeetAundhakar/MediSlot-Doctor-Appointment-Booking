import { Button, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';

export default function NotFound() {
  return (
    <Container className="py-5">
      <EmptyState
        icon={SearchX}
        title="Page not found"
        message="The page you requested does not exist yet."
        action={<Button as={Link} to="/">Back to home</Button>}
      />
    </Container>
  );
}
