import { Container, Row, Col, Card } from 'react-bootstrap';

export default function InfoSection({ title, items, cols = 3, variant = 'white' }) {
  return (
    <section className={`py-5 bg-${variant}`}>
      <Container>
        <h2 className="h3 text-center mb-4">{title}</h2>
        <Row className="g-3">
          {items.map((item) => (
            <Col key={item.title} md={6} lg={12 / cols}>
              <Card className="h-100">
                <Card.Body>
                  <Card.Title>{item.title}</Card.Title>
                  <Card.Text>{item.text}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}
