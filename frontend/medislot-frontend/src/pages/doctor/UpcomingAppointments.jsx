import { useCallback, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { doctorApi } from '../../api/doctor/doctorApi';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import RefreshButton from '../../components/common/RefreshButton';
import ScheduleRow from '../../components/doctor/ScheduleRow';
import { useFetch } from '../../hooks/useFetch';
import { formatLongDate } from '../../utils/formatters';
import { groupBy } from '../../utils/groupBy';

const PAGE_SIZE = 10;
const dayOf = (appointment) => appointment.appointmentDate;

export default function UpcomingAppointments() {
  const [page, setPage] = useState(0);
  const fetchUpcoming = useCallback(
    () => doctorApi.listAppointments({ status: 'CONFIRMED', upcoming: true, page, size: PAGE_SIZE }),
    [page],
  );
  const upcoming = useFetch(fetchUpcoming);
  const list = upcoming.data?.content ?? [];

  return (
    <>
      <PageHeader
        title="Upcoming"
        subtitle="Confirmed appointments from tomorrow onwards, earliest first."
        actions={<RefreshButton onClick={upcoming.reload} />}
      />
      <div className="panel">
        <AsyncContent
          request={upcoming}
          isEmpty={list.length === 0}
          empty={(
            <EmptyState
              icon={CalendarClock}
              title="No upcoming appointments"
              message="Requests you approve for a later day will appear here."
            />
          )}
        >
          {groupBy(list, dayOf).map(([day, appointments]) => (
            <section key={day} className="appointment-group">
              <h2>{formatLongDate(day)}</h2>
              <ul className="appointment-list">
                {appointments.map((appointment) => <ScheduleRow key={appointment.id} appointment={appointment} />)}
              </ul>
            </section>
          ))}
          {upcoming.data?.totalPages > 1 && (
            <div className="panel-footer">
              <Pagination page={upcoming.data.page} totalPages={upcoming.data.totalPages} onChange={setPage} />
            </div>
          )}
        </AsyncContent>
      </div>
    </>
  );
}
