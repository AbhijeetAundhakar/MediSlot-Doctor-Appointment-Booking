import { CalendarCheck, CircleCheck, Search } from 'lucide-react';

export const HERO = {
  title: 'Pick the half hour you’ll see your doctor.',
  subtitle: 'MediSlot shows every free 30-minute slot a doctor has. Request the one that suits you, the doctor approves it, and you follow the status online.',
  note: 'Doctors and hospital staff: log in with the account created for you by the hospital.',
};

export const SECTION_LINKS = [
  { href: '#booking', label: 'How booking works' },
  { href: '#roles', label: 'Patients, doctors, hospital' },
  { href: '#rules', label: 'Booking rules' },
];

// One made-up appointment, followed through every section and always labelled as an example.
export const EXAMPLE = {
  doctor: 'Dr. Kavya Rao',
  specialization: 'Dermatologist',
  patient: 'Anita Sharma',
  weekday: 'Tuesday',
  time: '11:30 AM',
};

export const EXAMPLE_DAY = [
  {
    label: 'Morning',
    slots: [
      { time: '9:00', status: 'booked' },
      { time: '9:30', status: 'free' },
      { time: '10:00', status: 'booked' },
      { time: '10:30', status: 'booked' },
      { time: '11:00', status: 'free' },
      { time: '11:30', status: 'yours' },
      { time: '12:00', status: 'free' },
      { time: '12:30', status: 'booked' },
    ],
  },
  {
    label: 'Afternoon',
    slots: [
      { time: '2:00', status: 'free' },
      { time: '2:30', status: 'booked' },
      { time: '3:00', status: 'free' },
      { time: '3:30', status: 'free' },
      { time: '4:00', status: 'booked' },
      { time: '4:30', status: 'free' },
    ],
  },
];

export const ROLE_ACTIONS = {
  patient: ['Find a doctor by specialization', 'Request a free slot', 'Cancel when plans change'],
  doctor: ['Approve or reject each request', 'See today and upcoming patients', 'Set your own weekly timings'],
  hospital: ['Add doctors and manage their timings', 'See every patient and appointment', 'Activate or deactivate a doctor'],
};

export const BOOKING_RULES = [
  { term: 'Confirmed means yours', detail: 'Once the doctor confirms, nobody else can hold that slot.' },
  { term: 'Up to 30 days ahead', detail: 'Choose any free slot from today through the next 30 days.' },
  { term: 'Cancel until 2 hours before', detail: 'That applies to confirmed appointments. A pending request can be cancelled at any time.' },
  { term: 'Three open requests', detail: 'You can have up to three requests waiting for approval at once.' },
];

// Shown on the patient dashboard.
export const STEPS = [
  { icon: Search, title: '1. Choose a doctor', text: 'Browse the hospital doctors and filter by specialization.' },
  { icon: CalendarCheck, title: '2. Pick a free slot', text: 'See live 30-minute slots. Booked slots are never shown as free.' },
  { icon: CircleCheck, title: '3. Get confirmation', text: 'The doctor approves your request. Track the status online.' },
];
