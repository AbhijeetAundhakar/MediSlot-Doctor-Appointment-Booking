import { Col, Row } from 'react-bootstrap';
import DoctorProfileCard from './DoctorProfileCard';

export default function DoctorCardGrid({ doctors, onToggleActive }) {
  return (
    <Row className="g-3">
      {doctors.map((doctor) => (
        <Col key={doctor.id} md={6} xl={4}>
          <DoctorProfileCard doctor={doctor} onToggleActive={onToggleActive} />
        </Col>
      ))}
    </Row>
  );
}
