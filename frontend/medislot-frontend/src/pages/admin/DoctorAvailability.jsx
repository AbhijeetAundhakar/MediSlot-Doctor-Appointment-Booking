import { useCallback, useState } from 'react';
import { Alert, Button, Table } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adminApi } from '../../api/admin/adminApi';
import AvailabilityForm from '../../components/admin/AvailabilityForm';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import { useFetch } from '../../hooks/useFetch';
import { getErrorMessage, getFieldErrors } from '../../utils/errorMessage';
import { formatTime, weekdayName } from '../../utils/formatters';

const EMPTY = { dayOfWeek: '', startTime: '', endTime: '' };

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

export default function DoctorAvailability() {
  const { id } = useParams();
  const fetchTimings = useCallback(() => adminApi.listAvailability(id), [id]);
  const { data, loading, error, reload } = useFetch(fetchTimings);
  const [form, setForm] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const onChange = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(form);
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await adminApi.createAvailability(id, {
        dayOfWeek: Number(form.dayOfWeek),
        startTime: form.startTime,
        endTime: form.endTime,
        slotMinutes: 30,
      });
      toast.success('Timing added');
      setForm(EMPTY);
      reload();
    } catch (err) {
      const backendFields = getFieldErrors(err);
      if (Object.keys(backendFields).length) {
        setFieldErrors(backendFields);
      } else {
        setFormError(getErrorMessage(err));
      }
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
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const list = data ?? [];

  return (
    <>
      <PageHeader
        title="Doctor availability"
        actions={<Button as={Link} to="/admin/doctors" size="sm" variant="outline-secondary">Back to doctors</Button>}
      />

      <AvailabilityForm
        form={form}
        errors={fieldErrors}
        submitting={submitting}
        onChange={onChange}
        onSubmit={onSubmit}
      />
      {formError && <Alert variant="danger">{formError}</Alert>}

      {loading && <Loader />}
      {error && <ErrorAlert message={error} onRetry={reload} />}
      {!loading && !error && list.length === 0 && (
        <EmptyState message="No timings yet. Add a weekly window such as Monday 10:00 to 13:00." />
      )}
      {!loading && !error && list.length > 0 && (
        <Table responsive hover className="bg-white">
          <thead>
            <tr>
              <th>Weekday</th>
              <th>From</th>
              <th>To</th>
              <th>Slot</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((item) => (
              <tr key={item.id}>
                <td>{weekdayName(item.dayOfWeek)}</td>
                <td>{formatTime(item.startTime)}</td>
                <td>{formatTime(item.endTime)}</td>
                <td>{item.slotMinutes} min</td>
                <td>
                  <Button size="sm" variant="outline-danger" onClick={() => setPendingDelete(item)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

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
