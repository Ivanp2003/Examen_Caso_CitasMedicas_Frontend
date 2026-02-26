import api from './api';

export const especialidadService = {
  obtenerTodas: async () => {
    const response = await api.get('/especialidades');
    return response.data.data || [];
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/especialidades/${id}`);
    return response.data.data;
  },

  crear: async (datos) => {
    const response = await api.post('/especialidades', datos);
    return response.data;
  },

  actualizar: async (id, datos) => {
    const response = await api.put(`/especialidades/${id}`, datos);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/especialidades/${id}`);
    return response.data;
  }
};
