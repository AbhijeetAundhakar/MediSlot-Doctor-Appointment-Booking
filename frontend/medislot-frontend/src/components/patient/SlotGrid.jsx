import { Button } from 'react-bootstrap';
import { formatTime } from '../../utils/formatters';

export default function SlotGrid({ slots, selected, onSelect }) {
  return (
    <div className="d-flex flex-wrap gap-2">
      {slots.map((slot) => {
        const booked = slot.status === 'BOOKED';
        const isSelected = selected === slot.startTime;
        return (
          <Button
            key={slot.startTime}
            type="button"
            size="sm"
            disabled={booked}
            variant={booked ? 'secondary' : isSelected ? 'primary' : 'outline-primary'}
            onClick={() => onSelect(slot.startTime)}
          >
            {formatTime(slot.startTime)}
            {booked ? ' · Booked' : ''}
          </Button>
        );
      })}
    </div>
  );
}
