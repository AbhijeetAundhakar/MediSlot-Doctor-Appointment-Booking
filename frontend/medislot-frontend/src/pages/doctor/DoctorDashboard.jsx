import { Col, Row, Table } from 'react-bootstrap';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

const STATS = [
  { label: 'Pending requests', value: 4 },
  { label: "Today's appointments", value: 6 },
  { label: 'Upcoming', value: 11 },
];

const TODAY = [
  { patient: 'Anita Sharma', time: '10:00 AM', reason: 'Fever and cough', status: 'CONFIRMED' },
  { patient: 'Rahul Verma', time: '11:30 AM', reason: 'Follow-up visit', status: 'CONFIRMED' },
  { patient: 'Sneha Patil', time: '02:00 PM', reason: 'Chest pain checkup', status: 'PENDING' },
];

export default function DoctorDashboard() {
  return (
    <>
      <PageHeader title="Doctor dashboard" />
      <Row className="g-3 mb-4">
        {STATS.map((item) => (
          <Col key={item.label} md={4}>
            <StatCard label={item.label} value={item.value} />
          </Col>
        ))}
      </Row>
      <h2 className="h6 mb-2">Today</h2>
      <Table responsive hover className="bg-white">
        <thead>
          <tr>
            <th>Patient</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {TODAY.map((row) => (
            <tr key={row.patient}>
              <td>{row.patient}</td>
              <td>{row.time}</td>
              <td>{row.reason}</td>
              <td><StatusBadge status={row.status} /></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
