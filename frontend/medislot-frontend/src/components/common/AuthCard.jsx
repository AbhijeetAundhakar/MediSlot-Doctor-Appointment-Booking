import { Card, Col, Container, Row } from 'react-bootstrap';
import consultationPhoto from '../../assets/images/login-consultation.webp';
import { HERO } from '../../config/landingContent';
import AppImage from './AppImage';

export default function AuthCard({ title, subtitle, children }) {
  return (
    <Container className="py-4 py-lg-5">
      <Card className="overflow-hidden">
        <Row className="g-0">
          <Col lg={6} className="d-none d-lg-block position-relative">
            <AppImage src={consultationPhoto} alt="Doctor talking with a patient" className="position-absolute" />
            <div className="photo-caption position-absolute bottom-0 start-0 end-0 text-white p-4 pt-5">
              <p className="h4 text-white mb-1">{HERO.title}</p>
              <p className="mb-0">See free slots and send your request online.</p>
            </div>
          </Col>
          <Col lg={6}>
            <Card.Body className="p-4 p-md-5">
              <h1 className="h3 mb-1">{title}</h1>
              <p className="text-secondary mb-4">{subtitle}</p>
              {children}
            </Card.Body>
          </Col>
        </Row>
      </Card>
    </Container>
  );
}
