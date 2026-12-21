import axios from 'axios';
import { getToken, clearSession } from '../utils/tokenStorage';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginCall = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLoginCall) {
      clearSession();
      window.location.assign('/login?expired=1');
    }
    return Promise.reject(err);
  }
);

export default api;
