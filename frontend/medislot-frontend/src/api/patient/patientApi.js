import api from '../axiosClient';

export const patientApi = {
  createAppointment: (body) => api.post('/patient/appointments', body),
};
