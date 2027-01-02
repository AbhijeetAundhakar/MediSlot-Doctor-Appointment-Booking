import api from '../axiosClient';

export const specializationApi = {
  list: () => api.get('/specializations'),
};
