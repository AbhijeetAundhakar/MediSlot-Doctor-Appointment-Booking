import { useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { Clock } from 'lucide-react';
import AsyncContent from './AsyncContent';
import AvailabilityForm from './AvailabilityForm';
import ConfirmModal from './ConfirmModal';
import EmptyState from './EmptyState';
import ErrorAlert from './ErrorAlert';
import SectionCard from './SectionCard';
import TimingsTable from './TimingsTable';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';
import { formatTime, weekdayName } from '../../utils/formatters';

const EMPTY = { dayOfWeek: '', startTime: '', endTime: '' };
const SLOT_MINUTES = 30;

function startsOnHalfHour(time) {
  return Number(time.split(':')[1]) % SLOT_MINUTES === 0;
}

function validate(form, halfHourStartsOnly) {
  const errors = {};
  if (!form.dayOfWeek) errors.dayOfWeek = 'Select a weekday';
  if (!form.startTime) errors.startTime = 'Enter the start time';
  if (halfHourStartsOnly && form.startTime && !startsOnHalfHour(form.startTime)) {
    errors.startTime = 'Start on the hour or half past, such as 10:00 or 10:30';
  }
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

// Shared by the admin and doctor pages. `fetchTimings` must keep the same reference between renders.
export default function WeeklyTimings({
  fetchTimings, createTiming, updateTiming, deleteTiming, halfHourStartsOnly = false, deleteNote = '',
}) {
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
    return editingId ? updateTiming(editingId, request) : createTiming(request);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form, halfHourStartsOnly);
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
      await deleteTiming(pendingDelete.id);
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
          ? `Delete ${weekdayName(pendingDelete.dayOfWeek)} ${formatTime(pendingDelete.startTime)} to ${formatTime(pendingDelete.endTime)}? ${deleteNote}`.trim()
          : ''}
        confirmLabel="Delete"
        busy={deleting}
        onConfirm={onDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
