import api from './api';

export const pacienteService = {
  obtenerTodos: async () => {
    const response = await api.get('/pacientes');
    return response.data.data || [];
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/pacientes/${id}`);
    return response.data.data;
  },

  crear: async (datos) => {
    const response = await api.post('/pacientes', datos);
    return response.data;
  },

  actualizar: async (id, datos) => {
    const response = await api.put(`/pacientes/${id}`, datos);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/pacientes/${id}`);
    return response.data;
  }
};
