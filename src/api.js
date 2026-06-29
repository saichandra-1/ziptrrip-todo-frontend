import axios from 'axios';

const api = axios.create({ baseURL: process.env.REACT_APP_API_URL });

export const getTodos = (params) => api.get('/todos', { params });
export const getTodo = (id) => api.get(`/todos/${id}`);
export const createTodo = (data) => api.post('/todos', data);
export const updateTodo = (id, data) => api.put(`/todos/${id}`, data);
export const deleteTodo = (id) => api.delete(`/todos/${id}`);
