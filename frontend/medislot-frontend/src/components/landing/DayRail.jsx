import { Container } from 'react-bootstrap';
import { EXAMPLE, EXAMPLE_DAY } from '../../config/landingContent';

const STATUS_TEXT = { free: 'Free', booked: 'Booked', yours: 'Yours' };

function RailSlot({ slot }) {
  return (
    <li className={`rail-slot rail-slot-${slot.status}`}>
      <span className="rail-time">{slot.time}</span>
      <span className="rail-cell">{STATUS_TEXT[slot.status]}</span>
    </li>
  );
}

export default function DayRail() {
  return (
    <div className="day-rail">
      <Container as="figure" className="mb-0">
        <figcaption>
          <strong>A doctor’s {EXAMPLE.weekday}</strong>
          <span>Example day. Every block is one 30-minute slot.</span>
        </figcaption>
        <div className="rail-track" tabIndex={0} role="group" aria-label="Example day of slots">
          {EXAMPLE_DAY.map((session) => (
            <ul key={session.label} className="rail-session" aria-label={session.label} style={{ '--slots': session.slots.length }}>
              {session.slots.map((slot) => <RailSlot key={slot.time} slot={slot} />)}
            </ul>
          ))}
        </div>
      </Container>
    </div>
  );
}
