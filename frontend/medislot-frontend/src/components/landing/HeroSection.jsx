import { Button, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import heroDoctor from '../../assets/images/hero-doctor.webp';
import { HERO } from '../../config/landingContent';
import { useAuth } from '../../hooks/useAuth';
import AppImage from '../common/AppImage';

export default function HeroSection() {
  const { user, loading } = useAuth();

  return (
    <section className="hero-gradient py-5">
      <Container className="py-lg-4">
        <Row className="align-items-center g-4 g-lg-5">
          <Col lg={6}>
            <h1 className="display-5 fw-bold mb-3">{HERO.title}</h1>
            <p className="fs-5 text-secondary mb-4">{HERO.subtitle}</p>
            {loading ? null : user ? (
              !user.mustChangePassword && (
                <Button as={Link} to="/dashboard" size="lg">Go to my dashboard</Button>
              )
            ) : (
              <div className="d-flex flex-wrap gap-2">
                <Button as={Link} to="/register" size="lg">Sign Up</Button>
                <Button as={Link} to="/login" size="lg" variant="outline-primary" className="bg-white text-primary">Login</Button>
              </div>
            )}
            <p className="text-secondary small mt-4 mb-0">{HERO.note}</p>
          </Col>
          <Col lg={6}>
            <div className="hero-photo rounded-4 overflow-hidden shadow">
              <AppImage src={heroDoctor} alt="Doctor in a white coat with a stethoscope" />
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
