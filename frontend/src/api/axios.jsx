import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URI || 'http://localhost:5000/api/v1',
  withCredentials: true
});

export default api;