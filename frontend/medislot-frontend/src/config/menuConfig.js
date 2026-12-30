import {
  CalendarCheck, CalendarClock, CalendarDays, Clock, Inbox, LayoutDashboard, Search, Stethoscope, Users,
} from 'lucide-react';

export const MENU = {
  ADMIN: [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
    { label: 'Patients', path: '/admin/patients', icon: Users },
    { label: 'Appointments', path: '/admin/appointments', icon: CalendarDays },
  ],
  DOCTOR: [
    { label: 'Dashboard', path: '/doctor', icon: LayoutDashboard, end: true },
    { label: 'Pending Requests', path: '/doctor/requests', icon: Inbox },
    { label: "Today's List", path: '/doctor/today', icon: CalendarCheck },
    { label: 'Upcoming', path: '/doctor/upcoming', icon: CalendarClock },
    { label: 'My Availability', path: '/doctor/availability', icon: Clock },
  ],
  PATIENT: [
    { label: 'Dashboard', path: '/patient', icon: LayoutDashboard, end: true },
    { label: 'Find Doctors', path: '/patient/doctors', icon: Search },
    { label: 'My Appointments', path: '/patient/appointments', icon: CalendarDays },
  ],
};
