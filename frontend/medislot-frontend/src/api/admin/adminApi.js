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
};
