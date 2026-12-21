import { Card } from 'react-bootstrap';

export default function StatCard({ label, value }) {
  return (
    <Card className="h-100">
      <Card.Body>
        <div className="text-muted small">{label}</div>
        <div className="fs-3 fw-semibold">{value}</div>
      </Card.Body>
    </Card>
  );
}
