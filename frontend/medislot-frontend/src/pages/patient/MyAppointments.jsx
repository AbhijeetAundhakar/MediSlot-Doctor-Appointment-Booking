import { useCallback, useState } from 'react';
import { Button, Card, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus } from 'lucide-react';
import { patientApi } from '../../api/patient/patientApi';
import AppointmentTable from '../../components/common/AppointmentTable';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import { useFetch } from '../../hooks/useFetch';

const PAGE_SIZE = 10;

export default function MyAppointments() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const fetchAppointments = useCallback(
    () => patientApi.listAppointments({ status: status || undefined, page, size: PAGE_SIZE }),
    [status, page],
  );
  const appointments = useFetch(fetchAppointments);
  const list = appointments.data?.content ?? [];

  const onStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(0);
  };

  return (
    <>
      <PageHeader
        title="My appointments"
        subtitle="Follow your requests and see what the doctor decided."
        actions={(
          <Button as={Link} to="/patient/doctors">
            <Plus size={18} className="me-1" aria-hidden="true" /> Book appointment
          </Button>
        )}
      />

      <Card className="overflow-hidden">
        <Card.Header className="py-3">
          <div className="col-sm-6 col-md-4 col-xl-3">
            <Form.Select value={status} onChange={onStatusChange} aria-label="Filter by status">
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="REJECTED">Rejected</option>
            </Form.Select>
          </div>
        </Card.Header>

        <AsyncContent
          request={appointments}
          isEmpty={list.length === 0}
          empty={(
            <EmptyState
              icon={CalendarDays}
              title={status ? 'No matching appointments' : 'No appointments yet'}
              message={status ? 'You have no appointments with this status.' : 'Find a doctor and send your first request.'}
            />
          )}
        >
          <AppointmentTable appointments={list} person="doctor" />
          {appointments.data?.totalPages > 1 && (
            <Card.Footer className="d-flex justify-content-end bg-white py-3">
              <Pagination page={appointments.data.page} totalPages={appointments.data.totalPages} onChange={setPage} />
            </Card.Footer>
          )}
        </AsyncContent>
      </Card>
    </>
  );
}
