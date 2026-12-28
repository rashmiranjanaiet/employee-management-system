import axios from 'axios';
import { tokenUtils } from '../utils/tokenUtils';
import type { ApiError } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(config => {
  const token = tokenUtils.getToken();
  if (token && config.url !== '/auth/login') config.headers.Authorization = 'Bearer ' + token;
  return config;
});

api.interceptors.response.use(response => response, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.config?.url !== '/auth/login') {
    tokenUtils.clear();
    window.location.replace('/login');
  }
  return Promise.reject(error);
});

export function apiError(error: unknown) {
  return axios.isAxiosError<ApiError>(error) ? error.response?.data : undefined;
}

export default api;
