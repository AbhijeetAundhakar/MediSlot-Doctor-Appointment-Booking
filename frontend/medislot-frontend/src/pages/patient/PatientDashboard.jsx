import { Button, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';

const NEXT = [
  { doctor: 'Dr. Meera Iyer', specialization: 'Cardiology', date: '21 Dec 2026', time: '10:00 AM', status: 'CONFIRMED' },
  { doctor: 'Dr. Arjun Nair', specialization: 'General Medicine', date: '22 Dec 2026', time: '09:30 AM', status: 'PENDING' },
  { doctor: 'Dr. Kavya Rao', specialization: 'Dermatology', date: '24 Dec 2026', time: '04:00 PM', status: 'CONFIRMED' },
  { doctor: 'Dr. Meera Iyer', specialization: 'Cardiology', date: '28 Dec 2026', time: '11:00 AM', status: 'PENDING' },
  { doctor: 'Dr. Arjun Nair', specialization: 'General Medicine', date: '30 Dec 2026', time: '03:30 PM', status: 'CONFIRMED' },
];

export default function PatientDashboard() {
  return (
    <>
      <PageHeader
        title="Patient dashboard"
        actions={<Button as={Link} to="/patient/doctors" size="sm">Book appointment</Button>}
      />
      <h2 className="h6 mb-2">Next appointments</h2>
      <Table responsive hover className="bg-white">
        <thead>
          <tr>
            <th>Doctor</th>
            <th>Specialization</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {NEXT.map((row) => (
            <tr key={`${row.doctor}-${row.date}-${row.time}`}>
              <td>{row.doctor}</td>
              <td>{row.specialization}</td>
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
