import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <Container className="py-5 text-center">
      <h1 className="h3">Page not found</h1>
      <p className="text-muted">The page you requested does not exist yet.</p>
      <Button as={Link} to="/" variant="primary">Back to home</Button>
    </Container>
  );
}
