import { CalendarDays } from 'lucide-react';
import PagePlaceholder from '../../components/common/PagePlaceholder';

export default function MyAppointments() {
  return (
    <PagePlaceholder
      title="My appointments"
      icon={CalendarDays}
      message="Requests you have sent are saved. You will be able to follow their status here."
    />
  );
}
