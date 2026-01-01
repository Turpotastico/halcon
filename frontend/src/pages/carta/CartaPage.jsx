import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Plus, Search, Edit, Trash2, FileText, Filter, LayoutGrid } from 'lucide-react';
import { ProductModal } from './components/ProductModal';

const CartaPage = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estado para el Modal
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // --- CARGAR PRODUCTOS ---
  const fetchProductos = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get('http://127.0.0.1:8000/api/productos/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProductos(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  // --- ELIMINAR ---
  const handleDelete = async (prod) => {
    const result = await Swal.fire({
        title: '¿Eliminar producto?',
        text: `Se borrará "${prod.nombre}" permanentemente.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`http://127.0.0.1:8000/api/productos/${prod.id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            Swal.fire('Eliminado', 'El producto ha sido eliminado.', 'success');
            fetchProductos();
        } catch (error) {
            Swal.fire('Error', 'No se pudo eliminar (puede tener ventas asociadas).', 'error');
        }
    }
  };

  // --- ABRIR MODAL (CREAR O EDITAR) ---
  const openModal = (prod = null) => {
      setSelectedProduct(prod);
      setShowModal(true);
  };

  // --- FILTRADO ---
  const filteredProducts = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.codigo && p.codigo.toLowerCase().includes(searchTerm.toLowerCase())) ||
    p.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-10 text-center">Cargando carta...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      
      {/* MODAL */}
      {showModal && (
          <ProductModal 
            productToEdit={selectedProduct}
            onClose={() => setShowModal(false)}
            onSuccess={fetchProductos}
          />
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                <FileText className="text-purple-600"/> Gestión de Carta
            </h1>
            <p className="text-gray-500">Administra tus platos, bebidas y precios.</p>
        </div>
        <button 
            onClick={() => openModal()}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2 transition-transform active:scale-95"
        >
            <Plus size={20}/> Nuevo Producto
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex items-center gap-4">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={20}/>
            <input 
                type="text" 
                placeholder="Buscar por nombre, código o categoría..." 
                className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:border-purple-500"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="text-sm text-gray-500 font-bold bg-gray-100 px-4 py-2 rounded-lg">
            {filteredProducts.length} Productos
        </div>
      </div>

      {/* TABLA DE PRODUCTOS */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 text-gray-600 uppercase text-xs font-bold">
                    <tr>
                        <th className="p-4">Código</th>
                        <th className="p-4">Producto</th>
                        <th className="p-4">Categoría</th>
                        <th className="p-4">Ubicación</th>
                        <th className="p-4 text-right">Precio</th>
                        <th className="p-4 text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {filteredProducts.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="p-8 text-center text-gray-400">
                                No se encontraron productos.
                            </td>
                        </tr>
                    ) : (
                        filteredProducts.map((prod) => (
                            <tr key={prod.id} className="hover:bg-purple-50 transition-colors group">
                                <td className="p-4 font-mono text-xs text-gray-500">{prod.codigo || '---'}</td>
                                <td className="p-4">
                                    <div className="font-bold text-gray-800">{prod.nombre}</div>
                                    {prod.descripcion && <div className="text-xs text-gray-400 truncate max-w-[200px]">{prod.descripcion}</div>}
                                </td>
                                <td className="p-4">
                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold">
                                        {prod.categoria}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-gray-600">
                                    {prod.ubicacion}
                                </td>
                                <td className="p-4 text-right font-bold text-gray-800">
                                    S/ {parseFloat(prod.precio).toFixed(2)}
                                </td>
                                <td className="p-4 flex justify-center gap-2">
                                    <button 
                                        onClick={() => openModal(prod)}
                                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                                        title="Editar"
                                    >
                                        <Edit size={18}/>
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(prod)}
                                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                        title="Eliminar"
                                    >
                                        <Trash2 size={18}/>
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default CartaPage;