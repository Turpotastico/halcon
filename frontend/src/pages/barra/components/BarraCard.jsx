import React from 'react';
import { Clock, CheckCircle, MessageSquare, Beer, Trash2, ClipboardList } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useAuth } from '../../../context/AuthContext';

const MySwal = withReactContent(Swal);

export const BarraCard = ({ orden, items, onStatusChange }) => {
  const { user } = useAuth();
  
  // Permisos: Solo Admin borra items terminados
  const isAdmin = user?.rol_nombre && ['ADMIN', 'ADMINISTRADOR', 'SUPERADMIN', 'SUPERADMINISTRADOR'].includes(user.rol_nombre.toUpperCase());

  // --- 1. ACTUALIZAR (Patch genérico) ---
  const updateItem = async (id, data) => {
    try {
        const token = localStorage.getItem('access_token');
        await axios.patch(`http://127.0.0.1:8000/api/detalles/${id}/`, data, { 
            headers: { Authorization: `Bearer ${token}` }
        });
        const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 1500 });
        Toast.fire({ icon: 'success', title: 'Actualizado' });
        onStatusChange();
    } catch (error) { console.error(error); }
  };

  // --- 2. ELIMINAR CON AUDITORÍA (Solo Admin) ---
  const handleDeleteFinished = async (item) => {
    const { value: motivo } = await Swal.fire({
        title: '¿Eliminar Bebida Terminada?',
        text: `Se moverá al historial de eliminados.`,
        input: 'textarea',
        inputPlaceholder: 'Motivo...',
        inputValidator: (v) => !v && 'Requerido',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        confirmButtonText: 'Sí, Eliminar'
    });

    if (!motivo) return;

    try {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` }};
        
        // Guardar en Auditoría
        await axios.post('http://127.0.0.1:8000/api/eliminados/', {
            orden_id: orden.id,
            producto_nombre: item.producto_nombre,
            cantidad: item.cantidad,
            precio: item.precio_unitario || 0,
            motivo: motivo,
            usuario: user?.nombres || 'Barman',
            mesa: orden.mesa
        }, config);

        // Borrar de la BD
        await axios.delete(`http://127.0.0.1:8000/api/detalles/${item.id}/`, config);

        Swal.fire('Eliminado', '', 'success');
        onStatusChange();
    } catch (e) { Swal.fire('Error', 'Fallo al eliminar', 'error'); }
  };

  // --- 3. GESTIÓN DE CLIC (Ventana Flotante) ---
  const handleItemClick = (item) => {
    
    // CASO A: YA ESTÁ LISTO -> Solo Admin puede borrar
    if (item.estado === 'LISTO') {
        if (!isAdmin) return; // Si es barman, no hace nada
        
        MySwal.fire({
            title: <div className="text-xl font-bold text-red-600">Gestión Admin</div>,
            html: (
                <div className="flex flex-col gap-4">
                    <p className="text-sm">¿Eliminar bebida terminada?</p>
                    <div className="bg-gray-100 p-2 rounded text-left text-sm font-mono border-l-4 border-blue-500">
                        {item.cantidad}x {item.producto_nombre}
                    </div>
                    <button 
                        onClick={() => { Swal.close(); handleDeleteFinished(item); }}
                        className="bg-red-600 text-white p-3 rounded-lg font-bold hover:bg-red-700 flex items-center justify-center gap-2"
                    >
                        <Trash2 size={18}/> ELIMINAR Y AUDITAR
                    </button>
                    <button 
                        onClick={() => { Swal.close(); updateItem(item.id, { estado: 'EN ESPERA' }); }}
                        className="bg-yellow-500 text-white p-3 rounded-lg font-bold hover:bg-yellow-600 flex items-center justify-center gap-2"
                    >
                        <Clock size={18}/> REGRESAR A PENDIENTES
                    </button>
                </div>
            ),
            showConfirmButton: false, showCloseButton: true
        });
        return;
    }

    // CASO B: ESTÁ PENDIENTE -> Gestión de Barra
    const nextOrden = item.orden_check === 'SI' ? 'NO' : 'SI';
    const nextEstado = item.estado === 'LISTO' ? 'EN ESPERA' : 'LISTO';

    MySwal.fire({
      title: <div className="text-xl font-bold text-gray-700">Gestionar Bebida</div>,
      html: (
        <div className="flex flex-col gap-4 mt-2">
            <div className="bg-blue-50 p-3 rounded-lg text-left text-sm border border-blue-100">
                <p>Producto: <b className="uppercase text-blue-900">{item.producto_nombre}</b></p>
                <p>Nota: <span className="text-blue-600 font-bold">{item.nota || '-'}</span></p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
                {/* BOTÓN ORDEN */}
                <button 
                    onClick={() => { Swal.close(); updateItem(item.id, { orden_check: nextOrden }); }}
                    className={`p-3 rounded-lg border-2 font-bold text-sm flex flex-col items-center gap-1 transition-transform active:scale-95
                        ${item.orden_check === 'SI' 
                            ? 'bg-blue-100 border-blue-500 text-blue-700' 
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}`}
                >
                    <span className="text-xs uppercase flex items-center gap-1"><ClipboardList size={12}/> ORDEN</span>
                    <span className="text-lg">{item.orden_check || 'NO'}</span>
                </button>

                {/* BOTÓN ESTADO (CON AUTOMATIZACIÓN) */}
                <button 
                    onClick={() => { 
                        Swal.close(); 
                        // LÓGICA AUTOMÁTICA: Si marco LISTO, marco ORDEN: SI también.
                        const dataToSend = nextEstado === 'LISTO' 
                            ? { estado: 'LISTO', orden_check: 'SI' }
                            : { estado: 'EN ESPERA' };
                        
                        updateItem(item.id, dataToSend); 
                    }}
                    className={`p-3 rounded-lg border-2 font-bold text-sm flex flex-col items-center gap-1 transition-transform active:scale-95
                        ${item.estado === 'LISTO' 
                            ? 'bg-green-100 border-green-500 text-green-700' 
                            : 'bg-white border-yellow-400 text-yellow-600 hover:bg-yellow-50'}`}
                >
                    <span className="text-xs uppercase flex items-center gap-1"><Clock size={12}/> ESTADO</span>
                    <span className="text-lg">{item.estado}</span>
                </button>
            </div>

            {/* ATAJO: MARCAR TODO LISTO */}
            <button 
                onClick={() => { Swal.close(); updateItem(item.id, { estado: 'LISTO', orden_check: 'SI' }); }}
                className="w-full bg-blue-800 text-white p-3 rounded-lg font-bold hover:bg-blue-900 shadow-lg flex items-center justify-center gap-2"
            >
                <CheckCircle size={18}/> MARCAR TODO LISTO
            </button>
        </div>
      ),
      showConfirmButton: false, showCloseButton: true
    });
  };

  const isOrderReady = items.length > 0 && items.every(i => i.estado === 'LISTO');

  return (
    <div className={`rounded-xl shadow-lg border-2 overflow-hidden flex flex-col h-full transition-all duration-300 ${isOrderReady ? 'border-green-500 bg-green-50 opacity-90' : 'border-blue-200 bg-white'}`}>
      
      {/* HEADER AZUL (o Verde si todo listo) */}
      <div className={`p-3 text-white flex justify-between items-center ${isOrderReady ? 'bg-green-600' : 'bg-blue-700'}`}>
        <div>
            <div className="flex items-center gap-2">
                <Beer size={18} className="text-blue-200"/>
                <h3 className="font-bold text-lg">Mesa {orden.mesa}</h3>
            </div>
            <span className="text-xs opacity-75 uppercase block">{orden.cliente || 'Cliente General'}</span>
        </div>
        <div className="flex flex-col items-end">
             <span className="font-mono text-xl font-bold">#{orden.id}</span>
             <div className="flex items-center gap-1 text-xs opacity-75">
                <Clock size={12}/> <span>En Proceso</span>
             </div>
        </div>
      </div>

      {/* LISTA DE TRAGOS */}
      <div className="p-2 flex-1 overflow-y-auto space-y-2">
        {items.map((item) => (
            <div 
                key={item.id} 
                onClick={() => handleItemClick(item)}
                className={`cursor-pointer p-3 rounded-lg border-l-4 transition-all flex justify-between items-center select-none group relative overflow-hidden
                    ${item.estado === 'LISTO' 
                        ? 'bg-green-50 border-green-500 text-green-800' 
                        : 'bg-white border-blue-300 shadow-sm hover:bg-blue-50'
                    }`}
            >
                <div className="flex-1">
                    <div className="flex gap-2 font-bold text-lg leading-tight">
                        <span className={item.estado === 'LISTO' ? 'text-green-700' : 'text-blue-600'}>{item.cantidad}x</span>
                        <span className="uppercase text-gray-700">{item.producto_nombre}</span>
                    </div>
                    {item.nota && <div className="text-xs text-blue-600 font-bold mt-1 bg-blue-100 px-1 rounded w-fit">{item.nota}</div>}
                </div>

                {/* INDICADORES VISUALES */}
                <div className="flex flex-col items-end gap-1 ml-2">
                     <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${item.orden_check === 'SI' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'}`}>
                        {item.orden_check === 'SI' ? 'ORDEN OK' : 'NO ORDEN'}
                     </span>
                     
                     <div className="flex items-center gap-1 mt-1">
                         {item.estado === 'LISTO' && isAdmin && <Trash2 size={14} className="text-red-400 opacity-60"/>}
                         <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center
                            ${item.estado === 'LISTO' ? 'border-green-600 bg-green-600 text-white' : 'border-gray-300'}`}>
                            {item.estado === 'LISTO' && <CheckCircle size={12} />}
                         </div>
                     </div>
                </div>
            </div>
        ))}
      </div>
      
      {/* FOOTER */}
      <div className="p-2 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-400 font-bold uppercase">
         {isOrderReady ? <span className="text-green-600">¡Bebidas Listas!</span> : <span>Barra Activa</span>}
      </div>
    </div>
  );
};