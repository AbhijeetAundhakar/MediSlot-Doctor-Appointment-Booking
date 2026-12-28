import { Button } from 'react-bootstrap';
import { RefreshCw } from 'lucide-react';

export default function RefreshButton({ onClick }) {
  return (
    <Button variant="outline-secondary" onClick={onClick}>
      <RefreshCw size={16} className="me-1" aria-hidden="true" /> Refresh
    </Button>
  );
}
