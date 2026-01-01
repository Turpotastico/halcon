import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { X, Save, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const ProductModal = ({ productToEdit, onClose, onSuccess }) => {
  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [descripcion, setDescripcion] = useState('');
  
  // Lógica especial para Categoría "Otros"
  const [categoriaSelect, setCategoriaSelect] = useState('Entradas');
  const [categoriaOtro, setCategoriaOtro] = useState(''); // Para escribir a mano
  
  const [ubicacion, setUbicacion] = useState('Cocina 1');

  // Listas Fijas
  const categoriasFijas = ['Entradas', 'Frios', 'Calientes', 'Bebidas', 'Otros'];
  const ubicaciones = ['Cocina 1', 'Cocina 2', 'Barra 1', 'Barra 2'];

  // Cargar datos si es edición
  useEffect(() => {
    if (productToEdit) {
      setNombre(productToEdit.nombre);
      setPrecio(productToEdit.precio);
      setDescripcion(productToEdit.descripcion || '');
      setUbicacion(productToEdit.ubicacion || 'Cocina 1');
      
      // Verificar si la categoría es una de las fijas o es "Otros"
      if (categoriasFijas.includes(productToEdit.categoria) && productToEdit.categoria !== 'Otros') {
          setCategoriaSelect(productToEdit.categoria);
      } else {
          setCategoriaSelect('Otros');
          setCategoriaOtro(productToEdit.categoria); // Ponemos el valor custom
      }
    }
  }, [productToEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Determinar la categoría final
    let categoriaFinal = categoriaSelect;
    if (categoriaSelect === 'Otros') {
        if (!categoriaOtro.trim()) return Swal.fire('Error', 'Especifica la categoría', 'warning');
        categoriaFinal = categoriaOtro.trim();
    }

    const payload = {
      nombre,
      precio,
      descripcion,
      categoria: categoriaFinal,
      ubicacion,
      // No enviamos código, el backend lo genera
    };

    try {
      const token = localStorage.getItem('access_token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (productToEdit) {
        await axios.patch(`http://127.0.0.1:8000/api/productos/${productToEdit.id}/`, payload, config);
        Swal.fire('Actualizado', 'Producto modificado correctamente', 'success');
      } else {
        await axios.post('http://127.0.0.1:8000/api/productos/', payload, config);
        Swal.fire('Creado', 'Producto agregado al inventario', 'success');
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudo guardar el producto', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gray-900 p-4 flex justify-between items-center text-white">
          <h2 className="text-lg font-bold">{productToEdit ? 'Editar Producto' : 'Nuevo Producto'}</h2>
          <button onClick={onClose} className="hover:bg-gray-700 p-2 rounded-full transition"><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Nombre */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Nombre del Producto</label>
            <input 
              type="text" required
              className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              placeholder="Ej: Lomo Saltado"
              value={nombre} onChange={e => setNombre(e.target.value)}
            />
          </div>

          {/* Precio y Código (Código es visual/automático) */}
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Precio (S/)</label>
                <input 
                  type="number" step="0.10" required
                  className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 font-bold text-right"
                  placeholder="0.00"
                  value={precio} onChange={e => setPrecio(e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-bold text-gray-400 mb-1">Código</label>
                <input 
                  type="text" disabled
                  className="w-full p-3 border rounded-xl bg-gray-100 text-gray-400 italic text-center"
                  value={productToEdit ? productToEdit.codigo : 'AUTOMÁTICO'}
                />
             </div>
          </div>

          {/* Categoría con lógica "Otros" */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Categoría</label>
            <div className="flex gap-2">
                <select 
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={categoriaSelect} 
                    onChange={e => setCategoriaSelect(e.target.value)}
                >
                    {categoriasFijas.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
                
                {/* Input condicional si selecciona "Otros" */}
                {categoriaSelect === 'Otros' && (
                    <input 
                        type="text" 
                        className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-purple-500 bg-purple-50 animate-in slide-in-from-left-2"
                        placeholder="Especifique..."
                        value={categoriaOtro}
                        onChange={e => setCategoriaOtro(e.target.value)}
                        autoFocus
                    />
                )}
            </div>
          </div>

          {/* Ubicación y Descripción */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Ubicación (Destino)</label>
                <select 
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={ubicacion} onChange={e => setUbicacion(e.target.value)}
                >
                    {ubicaciones.map(ubi => (
                        <option key={ubi} value={ubi}>{ubi}</option>
                    ))}
                </select>
              </div>
              <div>
                 <label className="block text-sm font-bold text-gray-700 mb-1">Descripción (Opcional)</label>
                 <input 
                    type="text"
                    className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                    placeholder="Ingredientes..."
                    value={descripcion} onChange={e => setDescripcion(e.target.value)}
                 />
              </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50">
                Cancelar
            </button>
            <button type="submit" className="flex-1 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-lg flex justify-center items-center gap-2">
                <Save size={20}/> {productToEdit ? 'Guardar Cambios' : 'Crear Producto'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};