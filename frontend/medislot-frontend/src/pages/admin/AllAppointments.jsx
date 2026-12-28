import { CalendarDays } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function AllAppointments() {
  return (
    <PagePlaceholder
      title="Appointments"
      icon={CalendarDays}
      message="Appointments across all doctors will be listed here."
    />
  );
}
