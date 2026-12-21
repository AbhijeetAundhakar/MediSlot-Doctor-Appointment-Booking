import { Button, Spinner } from 'react-bootstrap';
import FormField from '../common/FormField';
import { WEEKDAYS } from '../../utils/formatters';

export default function AvailabilityForm({ form, errors, submitting, onChange, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="mb-4" style={{ maxWidth: 420 }}>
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
      <FormField
        label="From"
        type="time"
        value={form.startTime}
        onChange={onChange('startTime')}
        error={errors.startTime}
      />
      <FormField
        label="To"
        type="time"
        value={form.endTime}
        onChange={onChange('endTime')}
        error={errors.endTime}
      />
      <Button type="submit" disabled={submitting}>
        {submitting ? <Spinner size="sm" animation="border" /> : 'Add timing'}
      </Button>
    </form>
  );
}
