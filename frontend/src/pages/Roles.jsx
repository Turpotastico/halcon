import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, X, Shield } from 'lucide-react';
import Swal from 'sweetalert2';

const Roles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Estado del Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentRole, setCurrentRole] = useState({
    id: null, nombre: '', descripcion: ''
  });

  // 1. Cargar Roles
  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await axios.get('http://127.0.0.1:8000/api/roles/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRoles(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error cargando roles", error);
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoles(); }, []);

  // 2. Guardar (Crear o Editar)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('access_token');
    const config = { headers: { Authorization: `Bearer ${token}` }};

    try {
      if (isEditing) {
        // Actualizar
        await axios.patch(`http://127.0.0.1:8000/api/roles/${currentRole.id}/`, currentRole, config);
      } else {
        // Crear
        await axios.post('http://127.0.0.1:8000/api/roles/', currentRole, config);
      }

      // 1. Cerramos el modal para que se vea limpio
      setIsModalOpen(false);
      
      // 2. Lanzamos la animación de ÉXITO
      Swal.fire({
        icon: 'success',
        title: isEditing ? '¡Rol Actualizado!' : '¡Rol Creado!',
        showConfirmButton: false,
        timer: 1500
      });

      // 3. Recargamos la lista
      fetchRoles();

    } catch (error) {
      console.error(error);
      // Alerta de Error
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo guardar. Es posible que el nombre del rol ya exista.',
        confirmButtonColor: '#9333ea'
      });
    }
  };

  // 3. Eliminar Rol (Con SweetAlert2)
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Eliminar este rol?',
      text: "Los usuarios con este rol quedarán 'Sin Rol'.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#9333ea',
      cancelButtonColor: '#ef4444',
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem('access_token');
        await axios.delete(`http://127.0.0.1:8000/api/roles/${id}/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        Swal.fire({
          icon: 'success',
          title: 'Eliminado',
          showConfirmButton: false,
          timer: 1500
        });

        fetchRoles();
      } catch (error) {
        Swal.fire({
          title: 'Error',
          text: 'No se pudo eliminar el rol.',
          icon: 'error'
        });
      }
    }
  };

  // 4. Abrir Modal
  const openModal = (role = null) => {
    if (role) {
      setIsEditing(true);
      setCurrentRole(role);
    } else {
      setIsEditing(false);
      setCurrentRole({ id: null, nombre: '', descripcion: '' });
    }
    setIsModalOpen(true);
  };

  // Filtro de búsqueda
  const filteredRoles = roles.filter(r => 
    r.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Roles</h1>
          <p className="text-gray-500 text-sm">Define los niveles de acceso del sistema</p>
        </div>
        <button onClick={() => openModal()} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all">
          <Plus size={18} /> Nuevo Rol
        </button>
      </div>

      {/* Buscador */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex items-center gap-3 border border-gray-100">
        <Search className="text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Buscar rol..." 
          className="flex-1 outline-none text-gray-600"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Nombre del Rol</th>
              <th className="px-6 py-4">Descripción</th>
              <th className="px-6 py-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="4" className="p-6 text-center">Cargando...</td></tr>
            ) : filteredRoles.map((role) => (
              <tr key={role.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-gray-400 font-mono text-xs">#{role.id}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                      <Shield size={18} />
                    </div>
                    <span className="font-bold text-gray-700">{role.nombre}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500 text-sm">
                  {role.descripcion || 'Sin descripción'}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openModal(role)} className="text-gray-400 hover:text-blue-600 p-1 hover:bg-blue-50 rounded">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(role.id)} className="text-gray-400 hover:text-red-600 p-1 hover:bg-red-50 rounded">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {filteredRoles.length === 0 && !loading && (
            <div className="p-8 text-center text-gray-400">No se encontraron roles.</div>
        )}
      </div>

      {/* Modal Flotante */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
            <div className="bg-gray-900 px-6 py-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg">{isEditing ? 'Editar Rol' : 'Crear Rol'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del Rol</label>
                <input 
                  type="text" 
                  required 
                  placeholder="Ej: Mesero, Cajero..."
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none bg-gray-50"
                  value={currentRole.nombre}
                  onChange={e => setCurrentRole({...currentRole, nombre: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea 
                  rows="3"
                  placeholder="Describe los permisos de este rol..."
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none bg-gray-50"
                  value={currentRole.descripcion}
                  onChange={e => setCurrentRole({...currentRole, descripcion: e.target.value})}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100">
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold shadow-md transition-all active:scale-95"
                >
                  {isEditing ? 'Guardar Cambios' : 'Crear Rol'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roles;