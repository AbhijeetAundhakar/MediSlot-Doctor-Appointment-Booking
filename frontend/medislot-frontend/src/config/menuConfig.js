export const MENU = {
  ADMIN: [
    { label: 'Dashboard', path: '/admin', end: true },
    { label: 'Doctors', path: '/admin/doctors' },
    { label: 'Patients', path: '/admin/patients' },
    { label: 'Appointments', path: '/admin/appointments' },
  ],
  DOCTOR: [
    { label: 'Dashboard', path: '/doctor', end: true },
    { label: 'Pending Requests', path: '/doctor/requests' },
    { label: "Today's List", path: '/doctor/today' },
    { label: 'Upcoming', path: '/doctor/upcoming' },
  ],
  PATIENT: [
    { label: 'Dashboard', path: '/patient', end: true },
    { label: 'Find Doctors', path: '/patient/doctors' },
    { label: 'My Appointments', path: '/patient/appointments' },
  ],
};
