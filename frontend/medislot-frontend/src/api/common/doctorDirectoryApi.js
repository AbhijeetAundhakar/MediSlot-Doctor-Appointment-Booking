import api from '../axiosClient';

export const doctorDirectoryApi = {
  list: ({ specializationId, page = 0, size = 50 } = {}) =>
    api.get('/doctors', {
      params: {
        page,
        size,
        ...(specializationId ? { specializationId } : {}),
      },
    }),
};
