import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/common/Navbar';
import Loading from '../../components/common/Loading';
import { especialidadService } from '../../services/especialidadService';
import { pacienteService } from '../../services/pacienteService';
import { citaService } from '../../services/citaService';
import { authService } from '../../services/authService';

const Dashboard = () => {
  const [stats, setStats] = useState({
    especialidades: 0,
    pacientes: 0,
    citas: 0
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [especialidades, pacientes, citas] = await Promise.all([
          especialidadService.obtenerTodas(),
          pacienteService.obtenerTodos(),
          citaService.obtenerTodas()
        ]);

        setStats({
          especialidades: especialidades.length,
          pacientes: pacientes.length,
          citas: citas.length
        });
      } catch (error) {
        console.error('Error al cargar datos del dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Loading message="Cargando dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Bienvenido - {user?.nombre} {user?.apellido}
          </h1>
          <p className="mt-2 text-gray-600">Panel de gestión del Sistema de Citas Médicas</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div 
            onClick={() => navigate('/especialidades')}
            className="bg-white overflow-hidden shadow rounded-lg p-6 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-2xl">📋</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Especialidades
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.especialidades}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div 
            onClick={() => navigate('/pacientes')}
            className="bg-white overflow-hidden shadow rounded-lg p-6 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-2xl">👥</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Pacientes
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.pacientes}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          <div 
            onClick={() => navigate('/citas')}
            className="bg-white overflow-hidden shadow rounded-lg p-6 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-2xl">📅</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Citas
                  </dt>
                  <dd className="text-2xl font-bold text-gray-900">
                    {stats.citas}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Acciones Rápidas
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/especialidades')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Gestionar Especialidades
            </button>
            <button
              onClick={() => navigate('/pacientes')}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Gestionar Pacientes
            </button>
            <button
              onClick={() => navigate('/citas')}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Gestionar Citas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
