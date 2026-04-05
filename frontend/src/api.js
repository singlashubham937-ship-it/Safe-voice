import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const sessionApi = {
  list: () => api.get('/sessions'),
  get: (id) => api.get(`/sessions/${id}`),
  create: (data) => api.post('/sessions', data),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
  analyze: (id) => api.post(`/sessions/${id}/analyze`),
  getPublic: () => api.get('/sessions/community'),
  getPublicStory: (id) => api.get(`/sessions/community/${id}`),
  exportPdfUrl: (id) => `http://localhost:3001/api/sessions/${id}/export-pdf`,
}

export const attachmentApi = {
  list: (sessionId) => api.get(`/attachments/sessions/${sessionId}/attachments`),
  upload: (sessionId, file, tag, eventId, collectionLocation) => {
    const form = new FormData()
    form.append('file', file)
    form.append('tag', tag || 'evidence')
    if (eventId) form.append('event_id', eventId)
    if (collectionLocation) form.append('collection_location', collectionLocation)
    return api.post(`/attachments/sessions/${sessionId}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  delete: (id) => api.delete(`/attachments/${id}`),
}

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (identifier, password) => api.post('/auth/login', { identifier, password }),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (identifier) => api.post('/auth/forgot-password', { identifier }),
  resetPassword: (identifier, otp, newPassword) => api.post('/auth/reset-password', { identifier, otp, newPassword }),
}

export default api
