import { Card } from 'react-bootstrap';
import IconTile from './IconTile';

export default function StatCard({ icon, label, value }) {
  return (
    <Card className="h-100">
      <Card.Body className="d-flex align-items-center gap-3">
        <IconTile icon={icon} />
        <div>
          <div className="text-secondary small">{label}</div>
          <div className="fs-3 fw-semibold lh-sm">{value}</div>
        </div>
      </Card.Body>
    </Card>
  );
}
