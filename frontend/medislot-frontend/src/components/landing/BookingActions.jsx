import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function PrimaryAction({ to, children }) {
  return (
    <Button as={Link} to={to} variant="ink" size="lg" className="btn-advance">
      {children} <ArrowRight size={18} aria-hidden="true" />
    </Button>
  );
}

export default function BookingActions() {
  const { user, loading } = useAuth();

  if (loading || user?.mustChangePassword) return null;
  if (user) return <PrimaryAction to="/dashboard">Go to my dashboard</PrimaryAction>;
  return (
    <div className="booking-actions">
      <PrimaryAction to="/register">Book an appointment</PrimaryAction>
      <Button as={Link} to="/login" variant="quiet" size="lg">I have an account</Button>
    </div>
  );
}
