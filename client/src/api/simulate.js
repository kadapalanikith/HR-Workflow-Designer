import api from './axiosInstance';

// POST /api/simulate — run the workflow simulation
export const simulateWorkflow = (payload) => api.post('/simulate', payload);
