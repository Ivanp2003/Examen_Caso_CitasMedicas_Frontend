const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const authService = {
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.mensaje || 'Error en login');
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('nombre');
    localStorage.removeItem('apellido');
    localStorage.removeItem('email');
  },

  isAuthenticated: () => !!localStorage.getItem('token'),

  getCurrentUser: () => ({
    nombre: localStorage.getItem('nombre'),
    apellido: localStorage.getItem('apellido'),
    email: localStorage.getItem('email'),
  })
};
