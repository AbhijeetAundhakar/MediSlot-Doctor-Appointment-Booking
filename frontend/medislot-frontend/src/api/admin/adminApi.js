import api from '../axiosClient';

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  createDoctor: (body) => api.post('/admin/doctors', body),
  listDoctors: ({ q, page = 0, size = 10 } = {}) =>
    api.get('/admin/doctors', {
      params: {
        page,
        size,
        ...(q ? { q } : {}),
      },
    }),
  getDoctor: (id) => api.get(`/admin/doctors/${id}`),
  updateDoctor: (id, body) => api.put(`/admin/doctors/${id}`, body),
  setDoctorActive: (id, active) => api.patch(`/admin/doctors/${id}/status`, { active }),
  listAvailability: (doctorId) => api.get(`/admin/doctors/${doctorId}/availability`),
  createAvailability: (doctorId, body) => api.post(`/admin/doctors/${doctorId}/availability`, body),
  updateAvailability: (id, body) => api.put(`/admin/availability/${id}`, body),
  deleteAvailability: (id) => api.delete(`/admin/availability/${id}`),
  listPatients: (params) => api.get('/admin/patients', { params }),
  listAppointments: (params) => api.get('/admin/appointments', { params }),
};
