import axios from 'axios';

// Backend URL comes from the environment so it works locally and on Vercel
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach the saved token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pull a friendly message out of any error
export const errorMessage = (err) =>
  err?.response?.data?.message || (err?.request ? 'Cannot reach the server. Please try again.' : 'Something went wrong');

export default api;
