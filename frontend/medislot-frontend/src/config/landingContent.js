import {
  Building2, CalendarCheck, CircleCheck, HeartPulse, ListChecks, Search, ShieldCheck, Smartphone, Stethoscope, Zap,
} from 'lucide-react';

export const HERO = {
  title: 'Book your doctor appointment in minutes',
  subtitle: 'MediSlot shows you the free time slots of a doctor, sends your request and tells you as soon as it is confirmed. No phone calls, no waiting in queues.',
  note: 'Doctors and hospital staff: log in with the account created for you by the hospital.',
};

export const STEPS = [
  { icon: Search, title: '1. Choose a doctor', text: 'Browse the hospital doctors and filter by specialization.' },
  { icon: CalendarCheck, title: '2. Pick a free slot', text: 'See live 30-minute slots. Booked slots are never shown as free.' },
  { icon: CircleCheck, title: '3. Get confirmation', text: 'The doctor approves your request. Track the status online.' },
];

export const ROLES_INFO = [
  { icon: HeartPulse, title: 'Patients', text: 'Register, find doctors, request appointments and track their status.' },
  { icon: Stethoscope, title: 'Doctors', text: 'See your requests, approve or reject them and view today and upcoming appointments.' },
  { icon: Building2, title: 'Hospital owner', text: 'Manage doctors and their timings and see all appointments at a glance.' },
];

export const FEATURES = [
  { icon: ShieldCheck, title: 'No double booking', text: 'Two patients can never hold the same confirmed slot.' },
  { icon: Zap, title: 'Live slots', text: 'Free slots are calculated from the doctor timings in real time.' },
  { icon: ListChecks, title: 'Clear status', text: 'Pending, confirmed, rejected or cancelled, always visible.' },
  { icon: Smartphone, title: 'Works on phones', text: 'Responsive layout for patients on mobile.' },
];
