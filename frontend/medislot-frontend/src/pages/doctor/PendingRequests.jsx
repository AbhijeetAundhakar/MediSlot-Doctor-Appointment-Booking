import { useCallback, useState } from 'react';
import { Button, Card } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { Check, Inbox, RefreshCw, X } from 'lucide-react';
import { doctorApi } from '../../api/doctor/doctorApi';
import AppointmentTable from '../../components/common/AppointmentTable';
import AsyncContent from '../../components/common/AsyncContent';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import RejectModal from '../../components/doctor/RejectModal';
import { useFetch } from '../../hooks/useFetch';
import { isPastSlot } from '../../utils/dateRules';
import { getErrorMessage } from '../../utils/errorMessage';
import { formatDate, formatTime } from '../../utils/formatters';

const PAGE_SIZE = 10;

function approveMessage({ patient, appointmentDate, startTime }) {
  return `Confirm ${patient.fullName} on ${formatDate(appointmentDate)} at ${formatTime(startTime)}? `
    + 'Other requests for this slot will be rejected.';
}

export default function PendingRequests() {
  const [page, setPage] = useState(0);
  const [approving, setApproving] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchRequests = useCallback(
    () => doctorApi.listAppointments({ status: 'PENDING', page, size: PAGE_SIZE }),
    [page],
  );
  const requests = useFetch(fetchRequests);
  const list = requests.data?.content ?? [];

  const closeModals = () => {
    setApproving(null);
    setRejecting(null);
  };

  // Approving can remove several rows, so go back to the first page instead of guessing which page still exists.
  const refresh = () => {
    setPage(0);
    requests.reload();
  };

  // The list is also reloaded after a failure, because it usually means the request changed meanwhile.
  const saveDecision = async (sendDecision, successMessage) => {
    setSaving(true);
    try {
      await sendDecision();
      toast.success(successMessage);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
      closeModals();
      refresh();
    }
  };

  const onApprove = () => saveDecision(() => doctorApi.approve(approving.id), 'Appointment confirmed');
  const onReject = (remark) => saveDecision(() => doctorApi.reject(rejecting.id, remark), 'Request rejected');

  const renderActions = (appointment) => {
    const passed = isPastSlot(appointment.appointmentDate, appointment.startTime);
    return (
      <div className="d-flex justify-content-end align-items-center gap-2">
        {passed ? <span className="small text-secondary">Time has passed</span> : (
          <Button size="sm" onClick={() => setApproving(appointment)}>
            <Check size={15} className="me-1" aria-hidden="true" /> Approve
          </Button>
        )}
        <Button size="sm" variant="outline-danger" onClick={() => setRejecting(appointment)}>
          <X size={15} className="me-1" aria-hidden="true" /> Reject
        </Button>
      </div>
    );
  };

  return (
    <>
      <PageHeader
        title="Pending requests"
        subtitle="Patients waiting for your decision, earliest appointment first."
        actions={(
          <Button variant="outline-secondary" onClick={requests.reload}>
            <RefreshCw size={16} className="me-1" aria-hidden="true" /> Refresh
          </Button>
        )}
      />

      <Card className="overflow-hidden">
        <AsyncContent
          request={requests}
          isEmpty={list.length === 0}
          empty={<EmptyState icon={Inbox} title="No pending requests" message="New requests from patients will appear here." />}
        >
          <AppointmentTable appointments={list} person="patient" renderActions={renderActions} />
          {requests.data?.totalPages > 1 && (
            <Card.Footer className="d-flex justify-content-end bg-white py-3">
              <Pagination page={requests.data.page} totalPages={requests.data.totalPages} onChange={setPage} />
            </Card.Footer>
          )}
        </AsyncContent>
      </Card>

      <ConfirmModal
        show={Boolean(approving)}
        title="Approve request"
        message={approving ? approveMessage(approving) : ''}
        confirmLabel="Approve"
        confirmVariant="primary"
        busy={saving}
        onConfirm={onApprove}
        onCancel={closeModals}
      />
      {rejecting && (
        <RejectModal appointment={rejecting} busy={saving} onReject={onReject} onCancel={closeModals} />
      )}
    </>
  );
}
