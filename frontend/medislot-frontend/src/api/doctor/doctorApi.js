import api from '../axiosClient';

export const doctorApi = {
  listAppointments: (params) => api.get('/doctor/appointments', { params }),
  approve: (id) => api.patch(`/doctor/appointments/${id}/approve`),
  reject: (id, remark) => api.patch(`/doctor/appointments/${id}/reject`, { remark }),
};
