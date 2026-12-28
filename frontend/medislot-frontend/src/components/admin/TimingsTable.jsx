import { Button, Table } from 'react-bootstrap';
import { Trash2 } from 'lucide-react';
import { formatTime, weekdayName } from '../../utils/formatters';

export default function TimingsTable({ timings, onDelete }) {
  return (
    <Table responsive hover className="mb-0 text-nowrap">
      <thead>
        <tr>
          <th>Weekday</th>
          <th>From</th>
          <th>To</th>
          <th>Slot</th>
          <th><span className="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        {timings.map((item) => (
          <tr key={item.id}>
            <td className="fw-semibold">{weekdayName(item.dayOfWeek)}</td>
            <td>{formatTime(item.startTime)}</td>
            <td>{formatTime(item.endTime)}</td>
            <td>{item.slotMinutes} min</td>
            <td className="text-end">
              <Button size="sm" variant="outline-danger" onClick={() => onDelete(item)}>
                <Trash2 size={15} className="me-1" aria-hidden="true" /> Delete
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
