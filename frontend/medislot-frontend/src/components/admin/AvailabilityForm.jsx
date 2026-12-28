import { Col, Row } from 'react-bootstrap';
import { WEEKDAYS } from '../../utils/formatters';
import FormField from '../common/FormField';
import SubmitButton from '../common/SubmitButton';

export default function AvailabilityForm({ form, errors, submitting, onChange, onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <FormField
        label="Weekday"
        as="select"
        value={form.dayOfWeek}
        onChange={onChange('dayOfWeek')}
        error={errors.dayOfWeek}
      >
        <option value="">Select weekday</option>
        {WEEKDAYS.map((day) => (
          <option key={day.value} value={day.value}>{day.label}</option>
        ))}
      </FormField>
      <Row className="gx-3">
        <Col sm={6} lg={12} xl={6}>
          <FormField label="From" type="time" value={form.startTime} onChange={onChange('startTime')} error={errors.startTime} />
        </Col>
        <Col sm={6} lg={12} xl={6}>
          <FormField label="To" type="time" value={form.endTime} onChange={onChange('endTime')} error={errors.endTime} />
        </Col>
      </Row>
      <SubmitButton submitting={submitting} className="w-100">Add timing</SubmitButton>
    </form>
  );
}
