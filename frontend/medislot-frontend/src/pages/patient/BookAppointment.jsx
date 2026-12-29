import { useCallback, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowLeft, CalendarX } from 'lucide-react';
import { doctorDirectoryApi } from '../../api/common/doctorDirectoryApi';
import { patientApi } from '../../api/patient/patientApi';
import AsyncContent from '../../components/common/AsyncContent';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import FormField from '../../components/common/FormField';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/common/PageHeader';
import SectionCard from '../../components/common/SectionCard';
import BookingSummary from '../../components/patient/BookingSummary';
import DayPicker from '../../components/patient/DayPicker';
import SlotGrid from '../../components/patient/SlotGrid';
import { useFetch } from '../../hooks/useFetch';
import { maxBookDateIso, todayIso } from '../../utils/dateRules';
import { getErrorMessage, showServerErrors } from '../../utils/errorMessage';
import { formatDate } from '../../utils/formatters';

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

  const selectDate = (nextDate) => {
    setDate(nextDate);
    setSelected('');
    setFormError('');
  };

  const selectSlot = (startTime) => {
    setSelected(startTime);
    setFieldErrors((current) => ({ ...current, slot: '' }));
  };

  const onReasonChange = (e) => {
    setReason(e.target.value);
    setFieldErrors((current) => ({ ...current, reason: '' }));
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
      <PageHeader
        title="Book appointment"
        subtitle="Pick a day and a free slot, then tell the doctor why you are visiting."
        actions={(
          <Button as={Link} to="/patient/doctors" variant="outline-secondary">
            <ArrowLeft size={16} className="me-1" aria-hidden="true" /> Back to doctors
          </Button>
        )}
      />

      <form onSubmit={onSubmit}>
        <Row className="g-4">
          <Col lg={8}>
            <SectionCard title="Choose a day" className="mb-4">
              <DayPicker selected={date} onSelect={selectDate} />
              <FormField
                label="Or pick another date"
                hint={`Bookings are open until ${formatDate(maxBookDateIso())}`}
                type="date"
                value={date}
                min={todayIso()}
                max={maxBookDateIso()}
                onChange={(e) => selectDate(e.target.value)}
              />
            </SectionCard>

            <SectionCard title="Available slots" subtitle={formatDate(date)} className="mb-4">
              <AsyncContent
                request={slots}
                isEmpty={slotList.length === 0}
                empty={<EmptyState icon={CalendarX} message="Doctor is not available on this day" />}
              >
                <SlotGrid slots={slotList} selected={selected} onSelect={selectSlot} />
              </AsyncContent>
              {fieldErrors.slot && <div className="text-danger small" role="alert">{fieldErrors.slot}</div>}
            </SectionCard>

            <SectionCard title="Reason for visit">
              <FormField
                label="Reason"
                as="textarea"
                rows={3}
                value={reason}
                onChange={onReasonChange}
                error={fieldErrors.reason}
                hint={`${reason.trim().length}/${MAX_REASON_LENGTH} characters`}
              />
            </SectionCard>
          </Col>

          <Col lg={4}>
            {formError && <ErrorAlert message={formError} />}
            <BookingSummary doctor={info} date={date} startTime={selected} submitting={submitting} />
          </Col>
        </Row>
      </form>
    </>
  );
}
