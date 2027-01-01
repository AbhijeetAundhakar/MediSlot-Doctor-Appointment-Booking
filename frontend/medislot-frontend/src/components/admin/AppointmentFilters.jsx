import { Button, Form } from 'react-bootstrap';
import { STATUS_OPTIONS } from '../../constants/appointmentStatus';
import ChipFilter from '../common/ChipFilter';

// `onChange` takes the name of the filter and its new value.
export default function AppointmentFilters({ filters, doctors, onChange, onClear }) {
  const hasFilter = Object.values(filters).some(Boolean);

  return (
    <div className="filter-bar">
      <ChipFilter
        label="Filter by status"
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={(status) => onChange('status', status)}
      />
      <div className="filter-fields">
        <Form.Select
          value={filters.doctorId}
          onChange={(e) => onChange('doctorId', e.target.value)}
          aria-label="Filter by doctor"
        >
          <option value="">All doctors</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>{doctor.fullName}</option>
          ))}
        </Form.Select>
        <Form.Control
          type="date"
          value={filters.date}
          onChange={(e) => onChange('date', e.target.value)}
          aria-label="Filter by date"
        />
        <Button variant="quiet" onClick={onClear} disabled={!hasFilter}>Clear</Button>
      </div>
    </div>
  );
}
