import { CalendarCheck } from 'lucide-react';
import AppointmentTable from '../common/AppointmentTable';
import AsyncContent from '../common/AsyncContent';
import EmptyState from '../common/EmptyState';

export default function TodaySchedule({ request }) {
  const appointments = request.data ?? [];

  return (
    <AsyncContent
      request={request}
      isEmpty={appointments.length === 0}
      empty={(
        <EmptyState
          icon={CalendarCheck}
          title="No appointments today"
          message="Requests you approve for today will appear here."
        />
      )}
    >
      <AppointmentTable appointments={appointments} person="patient" />
    </AsyncContent>
  );
}
