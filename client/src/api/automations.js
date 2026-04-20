import api from './axiosInstance';

// GET /api/automations — fetch actions catalog
export const getAutomations = () => api.get('/automations');

// GET /api/automations/:id
export const getAutomationById = (id) => api.get(`/automations/${id}`);
