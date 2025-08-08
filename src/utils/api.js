
import axios from 'axios';

// Prefer an environment variable for configurability; fall back to localhost for dev
const baseURL =
  process.env.REACT_APP_API_BASE_URL?.trim() || 'http://localhost:3000/api';

const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
