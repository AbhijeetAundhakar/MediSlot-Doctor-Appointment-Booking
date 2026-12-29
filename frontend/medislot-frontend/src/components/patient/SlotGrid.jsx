import { Button } from 'react-bootstrap';
import { formatTime } from '../../utils/formatters';

const PERIODS = [
  { label: 'Morning', from: '00:00', to: '12:00' },
  { label: 'Afternoon', from: '12:00', to: '17:00' },
  { label: 'Evening', from: '17:00', to: '24:00' },
];

function groupByPeriod(slots) {
  return PERIODS
    .map(({ label, from, to }) => ({
      label,
      slots: slots.filter((slot) => slot.startTime >= from && slot.startTime < to),
    }))
    .filter((group) => group.slots.length > 0);
}

function SlotButton({ slot, isSelected, onSelect }) {
  const booked = slot.status === 'BOOKED';
  return (
    <Button
      type="button"
      disabled={booked}
      variant={booked ? 'light' : isSelected ? 'primary' : 'outline-primary'}
      aria-pressed={isSelected}
      onClick={() => onSelect(slot.startTime)}
    >
      <span className={booked ? 'text-decoration-line-through' : undefined}>{formatTime(slot.startTime)}</span>
      {booked && <span className="d-block small">Booked</span>}
    </Button>
  );
}

export default function SlotGrid({ slots, selected, onSelect }) {
  return groupByPeriod(slots).map((group) => (
    <div key={group.label} className="mb-3">
      <div className="small text-secondary fw-medium mb-2">{group.label}</div>
      <div className="choice-grid">
        {group.slots.map((slot) => (
          <SlotButton
            key={slot.startTime}
            slot={slot}
            isSelected={selected === slot.startTime}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  ));
}
