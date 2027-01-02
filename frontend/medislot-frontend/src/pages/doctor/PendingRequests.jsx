import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';
import { Inbox } from 'lucide-react';
import { doctorApi } from '../../api/doctor/doctorApi';
import AppointmentRow from '../../components/common/AppointmentRow';
import AsyncContent from '../../components/common/AsyncContent';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import PageHeader from '../../components/common/PageHeader';
import Pagination from '../../components/common/Pagination';
import RefreshButton from '../../components/common/RefreshButton';
import RejectModal from '../../components/doctor/RejectModal';
import RequestActions from '../../components/doctor/RequestActions';
import { useFetch } from '../../hooks/useFetch';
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

  return (
    <>
      <PageHeader
        title="Pending requests"
        subtitle="Patients waiting for your decision, earliest appointment first."
        actions={<RefreshButton onClick={requests.reload} />}
      />

      <div className="panel">
        <AsyncContent
          request={requests}
          isEmpty={list.length === 0}
          empty={<EmptyState icon={Inbox} title="No pending requests" message="New requests from patients will appear here." />}
        >
          <ul className="appointment-list request-list">
            {list.map((appointment) => (
              <AppointmentRow
                key={appointment.id}
                appointment={appointment}
                person="patient"
                action={<RequestActions appointment={appointment} onApprove={setApproving} onReject={setRejecting} />}
              />
            ))}
          </ul>
          {requests.data?.totalPages > 1 && (
            <div className="panel-footer">
              <Pagination page={requests.data.page} totalPages={requests.data.totalPages} onChange={setPage} />
            </div>
          )}
        </AsyncContent>
      </div>

      <ConfirmModal
        show={Boolean(approving)}
        title="Approve request"
        message={approving ? approveMessage(approving) : ''}
        confirmLabel="Approve"
        confirmVariant="ink"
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
