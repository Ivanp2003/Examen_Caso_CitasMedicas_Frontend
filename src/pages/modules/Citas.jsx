import React, { useState, useEffect } from 'react';
import Navbar from '../../components/common/Navbar';
import Alert from '../../components/common/Alert';
import Modal from '../../components/common/Modal';
import Loading from '../../components/common/Loading';
import { citaService } from '../../services/citaService';
import { pacienteService } from '../../services/pacienteService';
import { especialidadService } from '../../services/especialidadService';
import { formatDateTime, validateRequired, generateCodigo } from '../../utils/helpers';

const Citas = () => {
  const [citas, setCitas] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingCita, setEditingCita] = useState(null);
  const [formData, setFormData] = useState({
    codigo: '',
    descripcion: '',
    paciente: '',
    especialidad: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [citasRes, pacientesRes, especialidadesRes] = await Promise.all([
        citaService.getAll(),
        pacienteService.getAll(),
        especialidadService.getAll()
      ]);

      setCitas(citasRes.data || []);
      setPacientes(pacientesRes.data || []);
      setEspecialidades(especialidadesRes.data || []);
      
      // Generate next codigo for new citas
      if (citasRes.data && citasRes.data.length > 0) {
        const maxCodigo = Math.max(...citasRes.data.map(c => c.codigo || 0));
        setFormData(prev => ({ ...prev, codigo: generateCodigo('', maxCodigo) }));
      } else {
        setFormData(prev => ({ ...prev, codigo: '1001' }));
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'Error al cargar datos' });
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!validateRequired(formData.codigo)) {
      newErrors.codigo = 'El código es requerido';
    }
    
    if (!validateRequired(formData.descripcion)) {
      newErrors.descripcion = 'La descripción es requerida';
    }
    
    if (!validateRequired(formData.paciente)) {
      newErrors.paciente = 'El paciente es requerido';
    }
    
    if (!validateRequired(formData.especialidad)) {
      newErrors.especialidad = 'La especialidad es requerida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      if (editingCita) {
        await citaService.update(editingCita._id, formData);
        setAlert({ type: 'success', message: 'Cita actualizada correctamente' });
      } else {
        await citaService.create(formData);
        setAlert({ type: 'success', message: 'Cita creada correctamente' });
      }
      
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      setAlert({ 
        type: 'error', 
        message: error.response?.data?.mensaje || 'Error al guardar cita' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cita) => {
    setEditingCita(cita);
    setFormData({
      codigo: cita.codigo,
      descripcion: cita.descripcion,
      paciente: cita.paciente._id,
      especialidad: cita.especialidad._id
    });
    setShowModal(true);
    setErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta cita?')) {
      return;
    }

    setLoading(true);
    try {
      await citaService.delete(id);
      setAlert({ type: 'success', message: 'Cita eliminada correctamente' });
      fetchData();
    } catch (error) {
      setAlert({ 
        type: 'error', 
        message: error.response?.data?.mensaje || 'Error al eliminar cita' 
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    const maxCodigo = Math.max(...citas.map(c => c.codigo || 0), 0);
    setFormData({
      codigo: generateCodigo('', maxCodigo),
      descripcion: '',
      paciente: '',
      especialidad: ''
    });
    setEditingCita(null);
    setErrors({});
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const getPacienteName = (pacienteId) => {
    const paciente = pacientes.find(p => p._id === pacienteId);
    return paciente ? `${paciente.nombre} ${paciente.apellido}` : 'N/A';
  };

  const getEspecialidadName = (especialidadId) => {
    const especialidad = especialidades.find(e => e._id === especialidadId);
    return especialidad ? especialidad.nombre : 'N/A';
  };

  if (loading && citas.length === 0) {
    return (
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Loading message="Cargando citas..." />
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
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Citas</h1>
              <p className="mt-2 text-gray-600">Gestión de citas médicas</p>
            </div>
            <button
              onClick={openModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium transition-colors"
            >
              + Nueva Cita
            </button>
          </div>
        </div>

        {/* Alert */}
        {alert && (
          <div className="mb-6">
            <Alert 
              type={alert.type} 
              message={alert.message} 
              onClose={() => setAlert(null)} 
            />
          </div>
        )}

        {/* Table */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            {citas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No hay citas registradas
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Paciente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Especialidad
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Descripción
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Fecha de Creación
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {citas.map((cita) => (
                      <tr key={cita._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {cita.codigo}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {cita.paciente?.nombre} {cita.paciente?.apellido}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {cita.especialidad?.nombre}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {cita.descripcion}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDateTime(cita.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleEdit(cita)}
                            className="text-indigo-600 hover:text-indigo-900 mr-3"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(cita._id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modal */}
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title={editingCita ? 'Editar Cita' : 'Nueva Cita'}
          size="medium"
        >
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Código
                </label>
                <input
                  type="text"
                  value={formData.codigo}
                  onChange={(e) => setFormData({...formData, codigo: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-3 py-2 border"
                  placeholder="1001"
                  readOnly={!editingCita}
                />
                {errors.codigo && (
                  <p className="mt-1 text-sm text-red-600">{errors.codigo}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Paciente
                </label>
                <select
                  value={formData.paciente}
                  onChange={(e) => setFormData({...formData, paciente: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-3 py-2 border"
                >
                  <option value="">Seleccione un paciente</option>
                  {pacientes.map((paciente) => (
                    <option key={paciente._id} value={paciente._id}>
                      {paciente.nombre} {paciente.apellido} - {paciente.email}
                    </option>
                  ))}
                </select>
                {errors.paciente && (
                  <p className="mt-1 text-sm text-red-600">{errors.paciente}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Especialidad
                </label>
                <select
                  value={formData.especialidad}
                  onChange={(e) => setFormData({...formData, especialidad: e.target.value})}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-3 py-2 border"
                >
                  <option value="">Seleccione una especialidad</option>
                  {especialidades.map((especialidad) => (
                    <option key={especialidad._id} value={especialidad._id}>
                      {especialidad.codigo} - {especialidad.nombre}
                    </option>
                  ))}
                </select>
                {errors.especialidad && (
                  <p className="mt-1 text-sm text-red-600">{errors.especialidad}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  rows={3}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-3 py-2 border"
                  placeholder="Descripción de la cita"
                />
                {errors.descripcion && (
                  <p className="mt-1 text-sm text-red-600">{errors.descripcion}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-md font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Guardando...' : (editingCita ? 'Actualizar' : 'Crear')}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};

export default Citas;
