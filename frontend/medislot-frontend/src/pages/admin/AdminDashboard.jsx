import { Col, Row, Table } from 'react-bootstrap';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

const STATS = [
  { label: 'Doctors', value: 12 },
  { label: 'Patients', value: 48 },
  { label: 'Appointments', value: 126 },
  { label: 'Pending', value: 9 },
];

const RECENT = [
  { patient: 'Anita Sharma', doctor: 'Dr. Meera Iyer', date: '21 Dec 2026', time: '10:00 AM', status: 'PENDING' },
  { patient: 'Rahul Verma', doctor: 'Dr. Arjun Nair', date: '21 Dec 2026', time: '11:30 AM', status: 'CONFIRMED' },
  { patient: 'Sneha Patil', doctor: 'Dr. Meera Iyer', date: '22 Dec 2026', time: '09:30 AM', status: 'CONFIRMED' },
  { patient: 'Imran Khan', doctor: 'Dr. Kavya Rao', date: '20 Dec 2026', time: '04:00 PM', status: 'CANCELLED' },
];

export default function AdminDashboard() {
  return (
    <>
      <PageHeader title="Admin dashboard" />
      <Row className="g-3 mb-4">
        {STATS.map((item) => (
          <Col key={item.label} xs={6} lg={3}>
            <StatCard label={item.label} value={item.value} />
          </Col>
        ))}
      </Row>
      <h2 className="h6 mb-2">Recent appointments</h2>
      <Table responsive hover className="bg-white">
        <thead>
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {RECENT.map((row) => (
            <tr key={`${row.patient}-${row.time}`}>
              <td>{row.patient}</td>
              <td>{row.doctor}</td>
              <td>{row.date}</td>
              <td>{row.time}</td>
              <td><StatusBadge status={row.status} /></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
