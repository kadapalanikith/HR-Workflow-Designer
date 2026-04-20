import api from './axiosInstance';

// GET /api/workflows
export const getWorkflows = () => api.get('/workflows');

// GET /api/workflows/:id
export const getWorkflowById = (id) => api.get(`/workflows/${id}`);

// POST /api/workflows
export const createWorkflow = (data) => api.post('/workflows', data);

// PUT /api/workflows/:id
export const updateWorkflow = (id, data) => api.put(`/workflows/${id}`, data);

// DELETE /api/workflows/:id
export const deleteWorkflow = (id) => api.delete(`/workflows/${id}`);
