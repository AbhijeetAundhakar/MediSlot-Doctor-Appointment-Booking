import api from '../axiosClient';

export const adminApi = {
  createDoctor: (body) => api.post('/admin/doctors', body),
  listDoctors: ({ q, page = 0, size = 10 } = {}) =>
    api.get('/admin/doctors', {
      params: {
        page,
        size,
        ...(q ? { q } : {}),
      },
    }),
  listAvailability: (doctorId) => api.get(`/admin/doctors/${doctorId}/availability`),
  createAvailability: (doctorId, body) => api.post(`/admin/doctors/${doctorId}/availability`, body),
  deleteAvailability: (id) => api.delete(`/admin/availability/${id}`),
};
