import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('carScoutUser') || '{}');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  toggleSave: (carId) => API.put(`/auth/save/${carId}`),
};

export const carAPI = {
  getAll: (params) => API.get('/cars', { params }),
  getById: (id) => API.get(`/cars/${id}`),
  create: (data) => API.post('/cars', data),
  update: (id, data) => API.put(`/cars/${id}`, data),
  delete: (id) => API.delete(`/cars/${id}`),
  getMyListings: () => API.get('/cars/my-listings'),
  compare: (ids) => API.post('/cars/compare', { ids }),
};

export const messageAPI = {
  send: (data) => API.post('/messages', data),
  getConversations: () => API.get('/messages/conversations'),
  getCarMessages: (carId, userId) => API.get(`/messages/${carId}/${userId}`),
};

export default API;
