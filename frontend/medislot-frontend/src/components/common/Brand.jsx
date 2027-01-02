import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

export default function Brand({ to, compact = false }) {
  return (
    <Link to={to} className="brand" aria-label="MediSlot">
      <BrandMark size={28} />
      {!compact && <span>MediSlot</span>}
    </Link>
  );
}
