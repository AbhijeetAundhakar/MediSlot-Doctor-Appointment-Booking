import api from '../axiosClient';

export const doctorApi = {
  getDashboard: () => api.get('/doctor/dashboard'),
  listAppointments: (params) => api.get('/doctor/appointments', { params }),
  listToday: () => api.get('/doctor/appointments/today'),
  approve: (id) => api.patch(`/doctor/appointments/${id}/approve`),
  reject: (id, remark) => api.patch(`/doctor/appointments/${id}/reject`, { remark }),
};
