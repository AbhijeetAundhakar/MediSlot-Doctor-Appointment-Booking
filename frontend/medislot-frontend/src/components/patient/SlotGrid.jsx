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
    <button
      type="button"
      className="choice choice-slot"
      disabled={booked}
      aria-pressed={isSelected}
      onClick={() => onSelect(slot.startTime)}
    >
      <strong>{formatTime(slot.startTime)}</strong>
      {booked && <span>Booked</span>}
    </button>
  );
}

export default function SlotGrid({ slots, selected, onSelect }) {
  return groupByPeriod(slots).map((group) => (
    <div key={group.label} className="slot-period">
      <h3>{group.label}</h3>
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
