import { useCallback, useState } from 'react';
import { Alert, Button, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import { patientApi } from '../../api/patient/patientApi';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import SlotGrid from '../../components/patient/SlotGrid';
import { useFetch } from '../../hooks/useFetch';
import { maxBookDateIso, todayIso } from '../../utils/dateRules';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';

const MAX_REASON_LENGTH = 255;

function validateBooking({ selected, reason }) {
  const errors = {};
  if (!selected) errors.slot = 'Select a time slot';
  if (!reason.trim()) errors.reason = 'Enter the reason';
  else if (reason.trim().length > MAX_REASON_LENGTH) {
    errors.reason = `Reason must be at most ${MAX_REASON_LENGTH} characters`;
  }
  return errors;
}

function toAppointmentRequest({ doctorId, date, startTime, reason }) {
  return {
    doctorId: Number(doctorId),
    appointmentDate: date,
    startTime,
    reason: reason.trim(),
  };
}

export default function BookAppointment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [date, setDate] = useState(todayIso());
  const [selected, setSelected] = useState('');
  const [reason, setReason] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDoctor = useCallback(() => doctorDirectoryApi.getById(id), [id]);
  const fetchSlots = useCallback(() => doctorDirectoryApi.getSlots(id, date), [id, date]);
  const doctor = useFetch(fetchDoctor);
  const slots = useFetch(fetchSlots);

  const onDateChange = (e) => {
    setDate(e.target.value);
    setSelected('');
    setFormError('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateBooking({ selected, reason });
    setFieldErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await patientApi.createAppointment(
        toAppointmentRequest({ doctorId: id, date, startTime: selected, reason }),
      );
      toast.success('Request sent. Waiting for the doctor');
      navigate('/patient/appointments');
    } catch (err) {
      showBookingError(err);
    } finally {
      setSubmitting(false);
    }
  };

  // 409 means someone took the slot (or it was already requested): refresh the slots so the patient picks again.
  const showBookingError = (err) => {
    if (err.response?.status === 409) {
      toast.error(getErrorMessage(err));
      setSelected('');
      slots.reload();
      return;
    }
    showServerErrors(err, { setFieldErrors, setFormError });
  };

  if (doctor.loading) return <Loader />;
  if (doctor.error) return <ErrorAlert message={doctor.error} onRetry={doctor.reload} />;

  const info = doctor.data;
  const slotList = slots.data?.slots ?? slots.data ?? [];

  return (
    <>
      <PageHeader title="Book appointment" />
      <div className="mb-3">
        <div className="fw-semibold">{info.fullName}</div>
        <div className="small text-muted">{info.specialization}</div>
        <div className="small text-muted">{info.qualification || 'Qualification not listed'}</div>
      </div>

      <form onSubmit={onSubmit} style={{ maxWidth: 560 }}>
        <FormField
          label="Date"
          type="date"
          value={date}
          min={todayIso()}
          max={maxBookDateIso()}
          onChange={onDateChange}
        />

        <div className="mb-3">
          <div className="form-label">Slots</div>
          {slots.loading && <Loader />}
          {slots.error && <ErrorAlert message={slots.error} onRetry={slots.reload} />}
          {!slots.loading && !slots.error && slotList.length === 0 && (
            <Alert variant="secondary">Doctor is not available on this day</Alert>
          )}
          {!slots.loading && !slots.error && slotList.length > 0 && (
            <SlotGrid slots={slotList} selected={selected} onSelect={setSelected} />
          )}
          {fieldErrors.slot && <div className="text-danger small mt-2">{fieldErrors.slot}</div>}
        </div>

        <FormField
          label="Reason"
          as="textarea"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          error={fieldErrors.reason}
        />

        {formError && <Alert variant="danger">{formError}</Alert>}

        <Button type="submit" disabled={submitting}>
          {submitting ? <Spinner size="sm" animation="border" /> : 'Submit'}
        </Button>
      </form>
    </>
  );
}
