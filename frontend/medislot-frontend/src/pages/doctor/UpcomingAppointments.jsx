import { useCallback, useState } from 'react';
import { Card } from 'react-bootstrap';
import { CalendarClock } from 'lucide-react';
import { doctorApi } from '../../api/doctor/doctorApi';
import AppointmentTable from '../../components/common/AppointmentTable';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import RefreshButton from '../../components/common/RefreshButton';
import { useFetch } from '../../hooks/useFetch';

const PAGE_SIZE = 10;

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
      <Card className="overflow-hidden">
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
          <AppointmentTable appointments={list} person="patient" />
          {upcoming.data?.totalPages > 1 && (
            <Card.Footer className="d-flex justify-content-end bg-white py-3">
              <Pagination page={upcoming.data.page} totalPages={upcoming.data.totalPages} onChange={setPage} />
            </Card.Footer>
          )}
        </AsyncContent>
      </Card>
    </>
  );
}
