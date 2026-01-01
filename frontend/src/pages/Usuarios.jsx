import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import Swal from 'sweetalert2';

// Importaciones para Exportar
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const Usuarios = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // --- ESTADOS DE PAGINACIÓN ---
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Por defecto 10

  // Estado para el Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    dni: '', email: '', nombres: '', apellidos: '', telefono: '', password: '', rol: ''
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const config = { headers: { Authorization: `Bearer ${token}` }};
      
      const [resUsers, resRoles] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/usuarios/', config),
        axios.get('http://127.0.0.1:8000/api/roles/', config)
      ]);
      
      setUsers(resUsers.data);
      setRoles(resRoles.data);
      setLoading(false);
    } catch (error) {
      console.error("Error cargando datos", error);
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- LÓGICA DE FILTRADO ---
  const filteredUsers = users.filter(u => 
    u.nombres.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.dni.includes(searchTerm)
  );

  // --- LÓGICA DE PAGINACIÓN ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Resetear a página 1 si se busca algo
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);


  // --- FUNCIONES DE EXPORTAR ---
  
  const exportToExcel = () => {
    // Preparamos los datos limpios para el Excel
    const dataToExport = filteredUsers.map(user => ({
      DNI: user.dni,
      Nombres: user.nombres,
      Apellidos: user.apellidos,
      Email: user.email,
      Teléfono: user.telefono,
      Rol: user.rol_nombre || 'Sin Rol',
      Estado: user.is_active ? 'Activo' : 'Inactivo'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Usuarios");
    XLSX.writeFile(workbook, "Reporte_Usuarios.xlsx");
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      doc.text("Reporte de Usuarios - Sistema Halcón", 14, 15);

      const tableColumn = ["DNI", "Nombres", "Apellidos", "Email", "Rol", "Estado"];
      const tableRows = [];

      filteredUsers.forEach(user => {
        const userData = [
          user.dni,
          user.nombres,
          user.apellidos,
          user.email,
          user.rol_nombre || 'Sin Rol',
          user.is_active ? 'Activo' : 'Inactivo'
        ];
        tableRows.push(userData);
      });

      // --- CAMBIO AQUÍ ---
      // En vez de doc.autoTable, usamos la función importada:
      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 20,
      });

      doc.save("Reporte_Usuarios.pdf");

    } catch (error) {
      console.error("Error al generar PDF:", error);
      alert("Error al generar el PDF. Revisa la consola.");
    }
  };

  // --- MANEJO DEL CRUD (Igual que antes) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('access_token');
    const config = { headers: { Authorization: `Bearer ${token}` }};
    
    try {
      if (isEditing) {
        const dataToSend = { ...currentUser };
        if (!dataToSend.password) delete dataToSend.password;
        await axios.patch(`http://127.0.0.1:8000/api/usuarios/${currentUser.dni}/`, dataToSend, config);
      } else {
        await axios.post('http://127.0.0.1:8000/api/usuarios/', currentUser, config);
      }
      setIsModalOpen(false);
      Swal.fire({ icon: 'success', title: isEditing ? '¡Actualizado!' : '¡Creado!', showConfirmButton: false, timer: 1500 });
      fetchData(); 
    } catch (error) {
      const errorMsg = error.response?.data?.detail || "Verifica los datos";
      Swal.fire({ icon: 'error', title: 'Error', text: errorMsg });
    }
  };

  const handleDelete = async (dni) => {
    const result = await Swal.fire({
      title: '¿Estás seguro?', text: "No podrás revertir esto.", icon: 'warning', showCancelButton: true, confirmButtonColor: '#9333ea', cancelButtonColor: '#ef4444', confirmButtonText: 'Sí, eliminar'
    });
    if (result.isConfirmed) {
      try {
        const token = localStorage.getItem('access_token');
        await axios.delete(`http://127.0.0.1:8000/api/usuarios/${dni}/`, { headers: { Authorization: `Bearer ${token}` }});
        Swal.fire({ icon: 'success', title: 'Eliminado', showConfirmButton: false, timer: 1500 });
        fetchData();
      } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo eliminar' }); }
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setIsEditing(true);
      setCurrentUser({ ...user, password: '' });
    } else {
      setIsEditing(false);
      setCurrentUser({ dni: '', email: '', nombres: '', apellidos: '', telefono: '', password: '', rol: '' });
    }
    setIsModalOpen(true);
  };

  return (
    <div>
      {/* Título y Botón Nuevo */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
          <p className="text-gray-500 text-sm">Administra el acceso al sistema</p>
        </div>
        <button onClick={() => openModal()} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg transition-all">
          <Plus size={18} /> Nuevo Usuario
        </button>
      </div>

      {/* --- BARRA SUPERIOR (Buscador + Exportar + Paginación) --- */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4 border border-gray-100">
        
        {/* Lado Izquierdo: Buscador */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-purple-100 transition-all"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Lado Derecho: Controles */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          
          {/* Selector "Mostrar X" */}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Mostrar</span>
            <select 
              className="border border-gray-300 rounded px-2 py-1 outline-none focus:border-purple-500"
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          {/* Botón PDF (Borde Rosa/Rojo) */}
          <button 
            onClick={exportToPDF}
            className="px-3 py-1 border border-pink-500 text-pink-600 rounded hover:bg-pink-50 text-sm font-medium transition-colors"
          >
            PDF
          </button>

          {/* Botón Excel (Borde Verde/Teal) */}
          <button 
            onClick={exportToExcel}
            className="px-3 py-1 border border-teal-500 text-teal-600 rounded hover:bg-teal-50 text-sm font-medium transition-colors"
          >
            Excel
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto"> 
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Usuario</th>
                <th className="px-6 py-4">Rol</th>
                <th className="px-6 py-4">Contacto</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan="5" className="p-6 text-center text-gray-500">Cargando usuarios...</td></tr>
              ) : currentUsers.length === 0 ? (
                <tr><td colSpan="5" className="p-6 text-center text-gray-500">No se encontraron resultados.</td></tr>
              ) : currentUsers.map((user) => (
                <tr key={user.dni} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
                        {user.nombres.charAt(0)}{user.apellidos.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800">{user.nombres} {user.apellidos}</div>
                        <div className="text-xs text-gray-500">DNI: {user.dni}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold uppercase">
                      {user.rol_nombre || 'Sin Rol'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div>{user.email}</div>
                    <div className="text-gray-400 text-xs">{user.telefono}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {user.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openModal(user)} className="text-gray-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded transition-colors" title="Editar">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(user.dni)} className="text-gray-400 hover:text-red-600 p-2 hover:bg-red-50 rounded transition-colors" title="Eliminar">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* --- FOOTER PAGINACIÓN --- */}
        {!loading && filteredUsers.length > 0 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Texto informativo */}
            <div className="text-sm text-gray-500">
              Mostrando registros del <span className="font-bold text-gray-800">{indexOfFirstItem + 1}</span> al <span className="font-bold text-gray-800">{Math.min(indexOfLastItem, filteredUsers.length)}</span> de un total de <span className="font-bold text-gray-800">{filteredUsers.length}</span> registros
            </div>

            {/* Botones */}
            <div className="flex items-center gap-1">
              <button 
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded border border-gray-200 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Anterior
              </button>

              {/* Números de página */}
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => paginate(i + 1)}
                  className={`px-3 py-1 rounded text-sm font-bold border ${
                    currentPage === i + 1 
                      ? 'bg-purple-600 text-white border-purple-600' // Activo (Morado)
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button 
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded border border-gray-200 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* --- MODAL (MISMO DE ANTES) --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">
            <div className="bg-gray-900 px-6 py-4 flex justify-between items-center">
              <h3 className="text-white font-bold text-lg">{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* (Mantén el mismo formulario que ya tenías aquí, lo he resumido para no hacerlo eterno) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">DNI</label>
                  <input type="text" maxLength={8} required disabled={isEditing} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none bg-gray-50 disabled:bg-gray-100" value={currentUser.dni} onChange={e => !isNaN(e.target.value) && setCurrentUser({...currentUser, dni: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                  <input type="text" required className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none" value={currentUser.telefono} onChange={e => setCurrentUser({...currentUser, telefono: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
                  <input type="text" required className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none" value={currentUser.nombres} onChange={e => setCurrentUser({...currentUser, nombres: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                  <input type="text" required className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none" value={currentUser.apellidos} onChange={e => setCurrentUser({...currentUser, apellidos: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                <input type="email" required className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none" value={currentUser.email} onChange={e => setCurrentUser({...currentUser, email: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                  <select className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none bg-white" value={currentUser.rol || ''} onChange={e => setCurrentUser({...currentUser, rol: e.target.value})}>
                    <option value="">Seleccionar...</option>
                    {roles.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{isEditing ? 'Nueva Contraseña' : 'Contraseña'}</label>
                  <input type="text" inputMode="numeric" pattern="[0-9]*" placeholder={isEditing ? "Vacío = No cambiar" : "Ej: 123456"} className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-purple-500 outline-none" value={currentUser.password} onChange={e => !isNaN(e.target.value) && setCurrentUser({...currentUser, password: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100">Cancelar</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-bold shadow-md">{isEditing ? 'Guardar Cambios' : 'Crear Usuario'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Usuarios;