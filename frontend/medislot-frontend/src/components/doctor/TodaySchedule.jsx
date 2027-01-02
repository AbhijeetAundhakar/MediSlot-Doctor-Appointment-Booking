import { CalendarCheck } from 'lucide-react';
import { useCurrentTime } from '../../hooks/useCurrentTime';
import AsyncContent from '../common/AsyncContent';
import EmptyState from '../common/EmptyState';
import ScheduleRow from './ScheduleRow';

const timeOf = ({ appointmentDate }, time) => new Date(`${appointmentDate}T${time}`);
const hasEnded = (appointment, now) => timeOf(appointment, appointment.endTime) <= now;
const hasStarted = (appointment, now) => timeOf(appointment, appointment.startTime) <= now;

export default function TodaySchedule({ request }) {
  const now = useCurrentTime();
  const appointments = request.data ?? [];
  const current = appointments.find((appointment) => !hasEnded(appointment, now));
  const marker = current && hasStarted(current, now) ? 'Now' : 'Next';

  return (
    <div className="panel">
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
        <ul className="appointment-list">
          {appointments.map((appointment) => (
            <ScheduleRow
              key={appointment.id}
              appointment={appointment}
              marker={appointment === current ? marker : undefined}
              passed={hasEnded(appointment, now)}
            />
          ))}
        </ul>
      </AsyncContent>
    </div>
  );
}
