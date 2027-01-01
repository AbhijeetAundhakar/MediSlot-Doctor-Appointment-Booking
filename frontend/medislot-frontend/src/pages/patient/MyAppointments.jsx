import { useCallback, useState } from 'react';
import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CalendarDays, Plus } from 'lucide-react';
import { patientApi } from '../../api/patient/patientApi';
import AsyncContent from '../../components/common/AsyncContent';
import ChipFilter from '../../components/common/ChipFilter';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import AppointmentRow from '../../components/patient/AppointmentRow';
import { STATUS_VARIANT } from '../../constants/appointmentStatus';
import { useFetch } from '../../hooks/useFetch';
import { canCancel } from '../../utils/appointmentRules';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatDate, formatMonth, formatTime, statusLabel } from '../../utils/formatters';

const PAGE_SIZE = 10;
const STATUS_OPTIONS = [
  { value: '', label: 'All' },
  ...Object.keys(STATUS_VARIANT).map((status) => ({ value: status, label: statusLabel(status) })),
];

// The list arrives sorted by date, so appointments of one month are next to each other.
function groupByMonth(appointments) {
  const months = new Map();
  appointments.forEach((appointment) => {
    const month = formatMonth(appointment.appointmentDate);
    months.set(month, [...(months.get(month) ?? []), appointment]);
  });
  return [...months];
}

function cancelMessage({ doctor, appointmentDate, startTime }) {
  return `Cancel your appointment with ${doctor.fullName} on ${formatDate(appointmentDate)} at ${formatTime(startTime)}? `
    + 'This cannot be undone.';
}

export default function MyAppointments() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [cancelling, setCancelling] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchAppointments = useCallback(
    () => patientApi.listAppointments({ status: status || undefined, page, size: PAGE_SIZE }),
    [status, page],
  );
  const appointments = useFetch(fetchAppointments);
  const list = appointments.data?.content ?? [];

  const onStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    setPage(0);
  };

  // With a status filter the cancelled row leaves the list, so its page may no longer exist.
  const refresh = () => {
    if (status) setPage(0);
    appointments.reload();
  };

  // The list is also reloaded after a failure, because it usually means the doctor decided meanwhile.
  const onCancelAppointment = async () => {
    setSaving(true);
    try {
      await patientApi.cancelAppointment(cancelling.id);
      toast.success('Appointment cancelled');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
      setCancelling(null);
      refresh();
    }
  };

  const renderAction = (appointment) => canCancel(appointment) && (
    <Button variant="quiet" className="btn-cancel" onClick={() => setCancelling(appointment)}>Cancel</Button>
  );

  return (
    <>
      <PageHeader
        title="My appointments"
        subtitle="Follow your requests and see what the doctor decided."
        actions={(
          <Button as={Link} to="/patient/doctors" variant="ink">
            <Plus size={18} className="me-1" aria-hidden="true" /> Book appointment
          </Button>
        )}
      />

      <ChipFilter label="Filter by status" options={STATUS_OPTIONS} value={status} onChange={onStatusChange} />

      <div className="panel">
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
          {groupByMonth(list).map(([month, appointmentsOfMonth]) => (
            <section key={month} className="appointment-month">
              <h2>{month}</h2>
              <ul className="appointment-list">
                {appointmentsOfMonth.map((appointment) => (
                  <AppointmentRow key={appointment.id} appointment={appointment} action={renderAction(appointment)} />
                ))}
              </ul>
            </section>
          ))}
          {appointments.data?.totalPages > 1 && (
            <div className="panel-footer">
              <Pagination page={appointments.data.page} totalPages={appointments.data.totalPages} onChange={setPage} />
            </div>
          )}
        </AsyncContent>
      </div>

      <ConfirmModal
        show={Boolean(cancelling)}
        title="Cancel appointment"
        message={cancelling ? cancelMessage(cancelling) : ''}
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep it"
        busy={saving}
        onConfirm={onCancelAppointment}
        onCancel={() => setCancelling(null)}
      />
    </>
  );
}
