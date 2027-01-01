import { isPastSlot } from './dateRules';

const CANCEL_CUTOFF_HOURS = 2;
const HOUR_IN_MS = 60 * 60 * 1000;

function isBeforeCancelCutoff({ appointmentDate, startTime }) {
  const startsAt = new Date(`${appointmentDate}T${startTime}`).getTime();
  return Date.now() <= startsAt - CANCEL_CUTOFF_HOURS * HOUR_IN_MS;
}

// Only decides whether to show the button. The backend checks the same rule again.
export function canCancel(appointment) {
  if (appointment.status === 'PENDING') return true;
  return appointment.status === 'CONFIRMED' && isBeforeCancelCutoff(appointment);
}

export function isConfirmedAhead({ status, appointmentDate, startTime }) {
  return status === 'CONFIRMED' && !isPastSlot(appointmentDate, startTime);
}
