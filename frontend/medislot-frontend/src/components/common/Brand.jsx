import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

export default function Brand({ to, compact = false }) {
  return (
    <Link to={to} className="d-inline-flex align-items-center gap-2 text-decoration-none" aria-label="MediSlot">
      <span className="bg-primary text-white rounded-3 d-inline-flex p-1">
        <Plus size={24} strokeWidth={3.5} aria-hidden="true" />
      </span>
      {!compact && <span className="fs-5 fw-bold text-dark">MediSlot</span>}
    </Link>
  );
}
