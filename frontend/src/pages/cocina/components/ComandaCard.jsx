import React from 'react';
import { Clock, CheckCircle, MessageSquare, ChefHat, ClipboardList, Utensils, Trash2, Flame } from 'lucide-react'; // Agregué Flame para "Enviado/Cocinando"
import axios from 'axios';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { useAuth } from '../../../context/AuthContext'; 

const MySwal = withReactContent(Swal);

export const ComandaCard = ({ orden, items, onStatusChange }) => {
  const { user } = useAuth();
  const isAdmin = user?.rol_nombre && ['ADMIN', 'ADMINISTRADOR', 'SUPERADMIN', 'SUPERADMINISTRADOR'].includes(user.rol_nombre.toUpperCase());

  // --- ACTUALIZAR ---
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

  // --- ELIMINAR (Admin) ---
  const handleDeleteFinished = async (item) => {
    const { value: motivo } = await Swal.fire({
        title: '¿Eliminar Plato Terminado?',
        text: `Auditoría requerida.`,
        input: 'textarea', inputPlaceholder: 'Motivo...',
        inputValidator: (v) => !v && 'Requerido',
        showCancelButton: true, confirmButtonColor: '#d33', confirmButtonText: 'Sí, Eliminar'
    });
    if (!motivo) return;

    try {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` }};
        await axios.post('http://127.0.0.1:8000/api/eliminados/', {
            orden_id: orden.id, producto_nombre: item.producto_nombre, cantidad: item.cantidad,
            precio: item.precio_unitario || 0, motivo: motivo, usuario: user?.nombres || 'Admin', mesa: orden.mesa
        }, config);
        await axios.delete(`http://127.0.0.1:8000/api/detalles/${item.id}/`, config);
        onStatusChange();
    } catch (e) { Swal.fire('Error', 'Fallo al eliminar', 'error'); }
  };

  // --- GESTIÓN DE ESTADOS ---
  const getNextState = (currentState) => {
      if (currentState === 'EN ESPERA') return 'ENVIADO';
      if (currentState === 'ENVIADO') return 'LISTO';
      return 'EN ESPERA'; // De listo vuelve a espera (ciclo)
  };

  const getStateColor = (state) => {
      if (state === 'LISTO') return 'bg-green-100 border-green-500 text-green-700';
      if (state === 'ENVIADO') return 'bg-blue-100 border-blue-500 text-blue-700';
      return 'bg-white border-yellow-400 text-yellow-600';
  };

  const handleItemClick = (item) => {
    // Si es LISTO y ADMIN -> Opción de borrar
    if (item.estado === 'LISTO' && isAdmin) {
        MySwal.fire({
            title: <div className="text-xl font-bold text-red-600">Gestión Admin</div>,
            html: (
                <div className="flex flex-col gap-4">
                    <p className="text-sm">¿Eliminar plato terminado?</p>
                    <div className="bg-gray-100 p-2 text-left font-mono">{item.cantidad}x {item.producto_nombre}</div>
                    <button onClick={() => { Swal.close(); handleDeleteFinished(item); }} className="bg-red-600 text-white p-3 rounded font-bold flex justify-center gap-2"><Trash2 size={18}/> ELIMINAR Y AUDITAR</button>
                    <button onClick={() => { Swal.close(); updateItem(item.id, { estado: 'EN ESPERA' }); }} className="bg-yellow-500 text-white p-3 rounded font-bold flex justify-center gap-2"><Clock size={18}/> REGRESAR A PENDIENTES</button>
                </div>
            ), showConfirmButton: false, showCloseButton: true
        });
        return;
    }

    const nextOrden = item.orden_check === 'SI' ? 'NO' : 'SI';
    const nextEstado = getNextState(item.estado);

    MySwal.fire({
      title: <div className="text-xl font-bold">Gestionar Plato</div>,
      html: (
        <div className="flex flex-col gap-4 mt-2">
            <div className="bg-gray-100 p-3 rounded-lg text-left text-sm">
                <p>Producto: <b className="uppercase">{item.producto_nombre}</b></p>
                <p>Estado Actual: <b className="text-purple-600">{item.estado}</b></p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
                {/* BOTÓN ORDEN */}
                <button 
                    onClick={() => { Swal.close(); updateItem(item.id, { orden_check: nextOrden }); }}
                    className={`p-3 rounded-lg border-2 font-bold text-sm flex flex-col items-center gap-1 ${item.orden_check === 'SI' ? 'bg-blue-100 border-blue-500 text-blue-700' : 'bg-white border-gray-300'}`}
                >
                    <span>ORDEN: {item.orden_check || 'NO'}</span>
                </button>

                {/* BOTÓN ESTADO (CICLO DE 3 PASOS) */}
                <button 
                    onClick={() => { 
                        Swal.close(); 
                        // Lógica: Si pasa a ENVIADO o LISTO -> Automáticamente Orden SI
                        const autoOrden = (nextEstado === 'ENVIADO' || nextEstado === 'LISTO') ? 'SI' : item.orden_check;
                        updateItem(item.id, { estado: nextEstado, orden_check: autoOrden }); 
                    }}
                    className={`p-3 rounded-lg border-2 font-bold text-sm flex flex-col items-center gap-1 ${getStateColor(item.estado)}`}
                >
                    <span>ESTADO</span>
                    <span className="text-lg">{item.estado}</span>
                    <span className="text-[10px] text-gray-500">Cambiar a {nextEstado}</span>
                </button>
            </div>
            
            <button onClick={() => { Swal.close(); updateItem(item.id, { estado: 'LISTO', orden_check: 'SI' }); }} className="w-full bg-gray-800 text-white p-3 rounded-lg font-bold">MARCAR TODO LISTO</button>
        </div>
      ), showConfirmButton: false, showCloseButton: true
    });
  };

  const isOrderReady = items.length > 0 && items.every(i => i.estado === 'LISTO');

  return (
    <div className={`rounded-xl shadow-lg border-2 overflow-hidden flex flex-col h-full transition-all duration-300 ${isOrderReady ? 'border-green-500 bg-green-50 opacity-80' : 'border-gray-300 bg-white'}`}>
      <div className={`p-3 text-white flex justify-between items-center ${isOrderReady ? 'bg-green-600' : 'bg-gray-800'}`}>
        <div>
            <div className="flex items-center gap-2"><ChefHat size={18} className="text-orange-200"/><h3 className="font-bold text-lg">Mesa {orden.mesa}</h3></div>
            <span className="text-xs opacity-75 uppercase block">{orden.cliente || 'Cliente General'}</span>
        </div>
        <div className="flex flex-col items-end"><span className="font-mono text-xl font-bold">#{orden.id}</span></div>
      </div>
      <div className="p-2 flex-1 overflow-y-auto space-y-2">
        {items.map((item) => (
            <div key={item.id} onClick={() => handleItemClick(item)} className={`cursor-pointer p-3 rounded-lg border-l-4 transition-all flex justify-between items-center select-none 
                ${item.estado === 'LISTO' ? 'bg-green-50 border-green-500 text-green-800' 
                : item.estado === 'ENVIADO' ? 'bg-blue-50 border-blue-400 text-blue-800' // Color para Enviado
                : 'bg-white border-orange-400 shadow-sm'}`}>
                <div className="flex-1">
                    <div className="flex gap-2 font-bold text-lg leading-tight">
                        <span className={item.estado === 'LISTO' ? 'text-green-700' : 'text-red-600'}>{item.cantidad}x</span>
                        <span className="uppercase">{item.producto_nombre}</span>
                    </div>
                    {item.nota && <div className="text-xs text-blue-600 font-bold mt-1">Nota: {item.nota}</div>}
                </div>
                <div className="flex flex-col items-end gap-1 ml-2">
                     <span className={`text-[9px] font-bold px-1 rounded ${item.orden_check === 'SI' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'}`}>{item.orden_check === 'SI' ? 'ORDEN OK' : 'NO ORDEN'}</span>
                     <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center 
                        ${item.estado === 'LISTO' ? 'border-green-600 bg-green-600 text-white' 
                        : item.estado === 'ENVIADO' ? 'border-blue-500 bg-blue-500 text-white' // Icono azul para Enviado
                        : 'border-gray-300'}`}>
                        {item.estado === 'LISTO' && <CheckCircle size={14} />}
                        {item.estado === 'ENVIADO' && <Flame size={14} />} 
                     </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};