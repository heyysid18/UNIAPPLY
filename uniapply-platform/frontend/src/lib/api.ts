import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Env var in prod
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authAPI = {
    login: (credentials: any) => api.post('/auth/login', credentials),
    register: (data: any) => api.post('/auth/register', data),
};

export const appAPI = {
    create: (data: any) => api.post('/applications', data),
    getMyApps: () => api.get('/applications/my'),
    getById: (id: string) => api.get(`/applications/${id}`),
    uploadDoc: (formData: FormData) => api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getAll: () => api.get('/applications'),
    updateStatus: (id: string, status: string) => api.put(`/applications/${id}/status`, { status }),
    addNote: (id: string, content: string) => api.post(`/applications/${id}/notes`, { content }),
    withdraw: (id: string) => api.post(`/applications/${id}/withdraw`)
};

export const ticketAPI = {
    create: (data: any) => api.post('/tickets', data),
    getAll: () => api.get('/tickets'),
    updateStatus: (id: string, status: string) => api.patch(`/tickets/${id}/status`, { status })
};

export default api;
