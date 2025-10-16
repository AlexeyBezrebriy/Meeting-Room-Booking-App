import axios from 'axios'
import { useAuthStore } from './store'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const { data } = await api.post('/auth/refresh')
        const currentUser = useAuthStore.getState().user
        if (currentUser) {
          useAuthStore.getState().setAuth(currentUser, data.access_token)
        }
        originalRequest.headers.Authorization = `Bearer ${data.access_token}`
        return api(originalRequest)
      } catch (refreshError) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
}

export const roomsApi = {
  getAll: () => api.get('/rooms'),
  getOne: (id: string) => api.get(`/rooms/${id}`),
  create: (data: { name: string; description?: string }) => api.post('/rooms', data),
  update: (id: string, data: { name?: string; description?: string }) =>
    api.put(`/rooms/${id}`, data),
  delete: (id: string) => api.delete(`/rooms/${id}`),
  addMember: (id: string, data: { email: string; role: string }) =>
    api.post(`/rooms/${id}/members`, data),
  removeMember: (id: string, memberId: string) => api.delete(`/rooms/${id}/members/${memberId}`),
}

export const bookingsApi = {
  getAll: () => api.get('/bookings'),
  getByRoom: (roomId: string) => api.get(`/bookings/room/${roomId}`),
  getOne: (id: string) => api.get(`/bookings/${id}`),
  create: (data: { roomId: string; startTime: string; endTime: string; description?: string }) =>
    api.post('/bookings', data),
  update: (id: string, data: { startTime?: string; endTime?: string; description?: string }) =>
    api.put(`/bookings/${id}`, data),
  delete: (id: string) => api.delete(`/bookings/${id}`),
}

export default api
