import { Button, Col, Row } from 'react-bootstrap';
import { WEEKDAYS } from '../../utils/formatters';
import FormField from './FormField';
import SubmitButton from './SubmitButton';

// `onCancelEdit` is given only while an existing timing is being edited.
export default function AvailabilityForm({ form, errors, submitting, onChange, onSubmit, onCancelEdit }) {
  return (
    <form onSubmit={onSubmit}>
      <FormField
        label="Weekday"
        as="select"
        value={form.dayOfWeek}
        onChange={onChange('dayOfWeek')}
        error={errors.dayOfWeek}
        autoFocus={Boolean(onCancelEdit)}
      >
        <option value="">Select weekday</option>
        {WEEKDAYS.map((day) => (
          <option key={day.value} value={day.value}>{day.label}</option>
        ))}
      </FormField>
      <Row className="gx-3">
        <Col xs={6} lg={12} xl={6}>
          <FormField label="From" type="time" value={form.startTime} onChange={onChange('startTime')} error={errors.startTime} />
        </Col>
        <Col xs={6} lg={12} xl={6}>
          <FormField label="To" type="time" value={form.endTime} onChange={onChange('endTime')} error={errors.endTime} />
        </Col>
      </Row>
      <SubmitButton variant="ink" submitting={submitting} className="w-100">
        {onCancelEdit ? 'Save changes' : 'Add timing'}
      </SubmitButton>
      {onCancelEdit && (
        <Button variant="quiet" className="w-100 mt-2" onClick={onCancelEdit} disabled={submitting}>
          Cancel
        </Button>
      )}
    </form>
  );
}
