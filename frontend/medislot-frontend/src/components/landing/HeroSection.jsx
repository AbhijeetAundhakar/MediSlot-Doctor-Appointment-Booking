import { Container, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { HERO } from '../../config/landingContent';

export default function HeroSection() {
  const { user, loading } = useAuth();

  return (
    <section className="py-5 bg-white">
      <Container>
        <h1 className="display-6 fw-bold">{HERO.title}</h1>
        <p className="lead col-lg-8 px-0">{HERO.subtitle}</p>
        {loading ? null : user ? (
          !user.mustChangePassword && (
            <Button as={Link} to="/dashboard" variant="primary">Go to my dashboard</Button>
          )
        ) : (
          <div className="d-flex gap-2">
            <Button as={Link} to="/register" variant="primary">Sign Up</Button>
            <Button as={Link} to="/login" variant="outline-primary">Login</Button>
          </div>
        )}
        <p className="text-muted small mt-3 mb-0">{HERO.note}</p>
      </Container>
    </section>
  );
}
