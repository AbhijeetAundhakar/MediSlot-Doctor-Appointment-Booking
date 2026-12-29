import { Card, Col, Container, Row } from 'react-bootstrap';
import IconTile from '../common/IconTile';

export default function InfoSection({ title, items, cols = 3, variant = 'white' }) {
  return (
    <section className={`py-5 bg-${variant}`}>
      <Container className="py-lg-3">
        <h2 className="text-center mb-5">{title}</h2>
        <Row className="g-4">
          {items.map((item) => (
            <Col key={item.title} md={6} lg={12 / cols}>
              <Card className="h-100">
                <Card.Body>
                  <IconTile icon={item.icon} />
                  <h3 className="h5 mt-3">{item.title}</h3>
                  <p className="text-secondary mb-0">{item.text}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}
