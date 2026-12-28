import { Card } from 'react-bootstrap';

export default function SectionCard({ title, subtitle, action, flush = false, className = '', children }) {
  return (
    <Card className={`overflow-hidden ${className}`}>
      <Card.Header className="d-flex justify-content-between align-items-center gap-3 py-3">
        <div>
          <h2 className="h6 mb-0">{title}</h2>
          {subtitle && <div className="small text-secondary mt-1">{subtitle}</div>}
        </div>
        {action}
      </Card.Header>
      {flush ? children : <Card.Body>{children}</Card.Body>}
    </Card>
  );
}
