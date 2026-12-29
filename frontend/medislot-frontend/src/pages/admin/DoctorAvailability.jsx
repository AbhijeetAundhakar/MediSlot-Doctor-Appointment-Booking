import { useCallback, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Link, useLocation, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, Clock } from 'lucide-react';
import { adminApi } from '../../api/admin/adminApi';
import AvailabilityForm from '../../components/admin/AvailabilityForm';
import TimingsTable from '../../components/admin/TimingsTable';
import AsyncContent from '../../components/common/AsyncContent';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import PageHeader from '../../components/common/PageHeader';
import SectionCard from '../../components/common/SectionCard';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';
import { formatTime, weekdayName } from '../../utils/formatters';

const EMPTY = { dayOfWeek: '', startTime: '', endTime: '' };
const SLOT_MINUTES = 30;

function validate(form) {
  const errors = {};
  if (!form.dayOfWeek) errors.dayOfWeek = 'Select a weekday';
  if (!form.startTime) errors.startTime = 'Enter the start time';
  if (!form.endTime) errors.endTime = 'Enter the end time';
  if (form.startTime && form.endTime && form.endTime <= form.startTime) {
    errors.endTime = 'End time must be after start time';
  }
  return errors;
}

function toAvailabilityRequest(form) {
  return {
    dayOfWeek: Number(form.dayOfWeek),
    startTime: form.startTime,
    endTime: form.endTime,
    slotMinutes: SLOT_MINUTES,
  };
}

export default function DoctorAvailability() {
  const { id } = useParams();
  const { state } = useLocation();
  const fetchTimings = useCallback(() => adminApi.listAvailability(id), [id]);
  const timings = useFetch(fetchTimings);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const onChange = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
    setFormError('');
  };

  const openForm = (nextForm, timingId) => {
    setForm(nextForm);
    setEditingId(timingId);
    setFieldErrors({});
    setFormError('');
  };

  const closeEdit = () => openForm(EMPTY, null);

  const onEdit = ({ id: timingId, dayOfWeek, startTime, endTime }) => {
    openForm({ dayOfWeek: String(dayOfWeek), startTime, endTime }, timingId);
  };

  const saveTiming = () => {
    const request = toAvailabilityRequest(form);
    return editingId ? adminApi.updateAvailability(editingId, request) : adminApi.createAvailability(id, request);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await saveTiming();
      toast.success(editingId ? 'Timing updated' : 'Timing added');
      closeEdit();
      timings.reload();
    } catch (err) {
      showServerErrors(err, { setFieldErrors, setFormError });
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await adminApi.deleteAvailability(pendingDelete.id);
      toast.success('Timing deleted');
      setPendingDelete(null);
      setFormError('');
      if (pendingDelete.id === editingId) closeEdit();
      timings.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const list = timings.data ?? [];

  return (
    <>
      <PageHeader
        title="Doctor availability"
        subtitle={state?.doctorName ? `Weekly timings for ${state.doctorName}` : 'Weekly timings patients can book'}
        actions={(
          <Button as={Link} to="/admin/doctors" variant="outline-secondary">
            <ArrowLeft size={16} className="me-1" aria-hidden="true" /> Back to doctors
          </Button>
        )}
      />

      <Row className="g-4">
        <Col lg={4}>
          <SectionCard title={editingId ? 'Edit timing' : 'Add timing'} subtitle={`Split into ${SLOT_MINUTES}-minute slots`}>
            {formError && <ErrorAlert message={formError} />}
            <AvailabilityForm
              form={form}
              errors={fieldErrors}
              submitting={submitting}
              onChange={onChange}
              onSubmit={onSubmit}
              onCancelEdit={editingId ? closeEdit : undefined}
            />
          </SectionCard>
        </Col>
        <Col lg={8}>
          <SectionCard title="Weekly timings" flush>
            <AsyncContent
              request={timings}
              isEmpty={list.length === 0}
              empty={(
                <EmptyState
                  icon={Clock}
                  title="No timings yet"
                  message="Add a weekly window such as Monday 10:00 to 13:00."
                />
              )}
            >
              <TimingsTable timings={list} onEdit={onEdit} onDelete={setPendingDelete} />
            </AsyncContent>
          </SectionCard>
        </Col>
      </Row>

      <ConfirmModal
        show={Boolean(pendingDelete)}
        title="Delete timing"
        message={pendingDelete
          ? `Delete ${weekdayName(pendingDelete.dayOfWeek)} ${formatTime(pendingDelete.startTime)} to ${formatTime(pendingDelete.endTime)}?`
          : ''}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
