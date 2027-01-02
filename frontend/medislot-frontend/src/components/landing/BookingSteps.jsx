import { Container } from 'react-bootstrap';
import { Check } from 'lucide-react';
import { EXAMPLE } from '../../config/landingContent';

const DOCTORS = [
  { name: 'Dr. Rahul Mehta', specialization: 'Cardiologist' },
  { name: EXAMPLE.doctor, specialization: EXAMPLE.specialization, chosen: true },
  { name: 'Dr. Arjun Nair', specialization: 'Pediatrician' },
];

const SLOTS = [
  { time: '10:30 AM', status: 'booked' },
  { time: '11:00 AM', status: 'free' },
  { time: EXAMPLE.time, status: 'yours' },
  { time: '12:00 PM', status: 'free' },
  { time: '12:30 PM', status: 'booked' },
  { time: '2:00 PM', status: 'free' },
];

const PROGRESS = [
  { label: 'Request sent', note: 'The doctor sees it with your reason for the visit' },
  { label: 'Pending', note: 'Waiting for the doctor to decide' },
  { label: 'Confirmed', note: `${EXAMPLE.weekday}, ${EXAMPLE.time} is yours`, current: true },
];

function DoctorChoice() {
  return (
    <ul className="sheet sheet-rows">
      {DOCTORS.map((doctor) => (
        <li key={doctor.name} className={doctor.chosen ? 'is-chosen' : undefined}>
          <span>{doctor.name}</span>
          <span>{doctor.specialization}</span>
          {doctor.chosen && <Check size={18} aria-label="Chosen" />}
        </li>
      ))}
    </ul>
  );
}

function SlotChoice() {
  return (
    <ul className="sheet sheet-slots">
      {SLOTS.map((slot) => (
        <li key={slot.time} className={`sheet-slot-${slot.status}`}>
          {slot.time}
          {slot.status === 'booked' && <span className="visually-hidden"> booked</span>}
          {slot.status === 'yours' && <span className="visually-hidden"> chosen</span>}
        </li>
      ))}
    </ul>
  );
}

function RequestProgress() {
  return (
    <ol className="sheet sheet-progress">
      {PROGRESS.map((stage) => (
        <li key={stage.label} className={stage.current ? 'is-current' : undefined}>
          <strong>{stage.label}</strong>
          <span>{stage.note}</span>
        </li>
      ))}
    </ol>
  );
}

const STEPS = [
  { title: 'Find the right doctor', text: 'Browse the hospital’s doctors and filter them by specialization.', Example: DoctorChoice },
  { title: 'Choose a free slot', text: 'You see the doctor’s day as it stands now. Booked times can’t be selected.', Example: SlotChoice },
  { title: 'Follow it to confirmation', text: 'The doctor approves or declines. If it’s declined, you see the reason.', Example: RequestProgress },
];

export default function BookingSteps() {
  return (
    <section id="booking" className="landing-section">
      <Container>
        <h2 className="landing-title">Booked in three steps, without a phone call.</h2>
        <ol className="booking-steps">
          {STEPS.map(({ title, text, Example }) => (
            <li key={title}>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <Example />
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
