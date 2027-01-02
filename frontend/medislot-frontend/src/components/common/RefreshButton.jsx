import { Button } from 'react-bootstrap';
import { RefreshCw } from 'lucide-react';

export default function RefreshButton({ onClick }) {
  return (
    <Button variant="line" onClick={onClick}>
      <RefreshCw size={16} className="me-2" aria-hidden="true" /> Refresh
    </Button>
  );
}
