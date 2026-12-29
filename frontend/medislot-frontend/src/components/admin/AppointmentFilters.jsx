import { Button, Col, Form, Row } from 'react-bootstrap';
import StatusSelect from '../common/StatusSelect';

export default function AppointmentFilters({ filters, doctors, onChange, onClear }) {
  const hasFilter = Object.values(filters).some(Boolean);

  return (
    <Row className="g-2">
      <Col sm={6} lg={3}>
        <StatusSelect value={filters.status} onChange={onChange('status')} />
      </Col>
      <Col sm={6} lg={4}>
        <Form.Select value={filters.doctorId} onChange={onChange('doctorId')} aria-label="Filter by doctor">
          <option value="">All doctors</option>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>{doctor.fullName}</option>
          ))}
        </Form.Select>
      </Col>
      <Col sm={6} lg={3}>
        <Form.Control type="date" value={filters.date} onChange={onChange('date')} aria-label="Filter by date" />
      </Col>
      <Col sm={6} lg={2}>
        <Button variant="outline-secondary" className="w-100" onClick={onClear} disabled={!hasFilter}>Clear</Button>
      </Col>
    </Row>
  );
}
