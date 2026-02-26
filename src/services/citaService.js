import api from './api';

export const citaService = {
  obtenerTodas: async () => {
    const response = await api.get('/citas');
    return response.data.data || [];
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/citas/${id}`);
    return response.data.data;
  },

  crear: async (datos) => {
    const response = await api.post('/citas', datos);
    return response.data;
  },

  actualizar: async (id, datos) => {
    const response = await api.put(`/citas/${id}`, datos);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/citas/${id}`);
    return response.data;
  }
};
