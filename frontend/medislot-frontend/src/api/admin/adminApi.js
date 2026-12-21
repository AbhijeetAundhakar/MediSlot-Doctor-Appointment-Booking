import api from '../axiosClient';

export const adminApi = {
  createDoctor: (body) => api.post('/admin/doctors', body),
};
