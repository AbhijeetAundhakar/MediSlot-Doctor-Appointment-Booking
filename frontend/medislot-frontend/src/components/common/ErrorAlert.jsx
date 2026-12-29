import { Alert, Button } from 'react-bootstrap';
import { CircleAlert } from 'lucide-react';

export default function ErrorAlert({ message, onRetry }) {
  return (
    <Alert variant="danger" className="d-flex align-items-center gap-2 mb-3">
      <CircleAlert size={20} className="flex-shrink-0" aria-hidden="true" />
      <span className="flex-grow-1">{message}</span>
      {onRetry && (
        <Button size="sm" variant="outline-danger" onClick={onRetry}>Retry</Button>
      )}
    </Alert>
  );
}
