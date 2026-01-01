import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Clock, User, Utensils, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CobrarModal from './components/CobrarModal'; // <--- Importamos el Modal con Detalles

const MesasPorCobrarPage = () => {
  const navigate = useNavigate();
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState(null);

  // 1. Cargar SOLO las ordenes PENDIENTES (Mesas Ocupadas)
  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      // Filtramos por estado=PENDIENTE para ver solo lo que falta cobrar
      const res = await axios.get('http://127.0.0.1:8000/api/ordenes/?estado=PENDIENTE', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrdenes(res.data);
    } catch (error) {
      console.error("Error cargando ordenes", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdenes();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-6 animate-in fade-in">
      
      {/* HEADER: Botón Regresar y Título */}
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/caja')}
          className="bg-white p-3 rounded-full shadow-sm hover:bg-gray-50 text-gray-700 transition-colors border border-gray-200"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
            <h1 className="text-3xl font-black text-gray-800">Cuentas por Cobrar</h1>
            <p className="text-gray-500 font-medium">Selecciona una mesa para ver su consumo y finalizar el pago.</p>
        </div>
      </div>

      {/* GRID DE MESAS OCUPADAS */}
      {loading ? (
        <div className="text-center py-20 text-gray-400 font-medium">Cargando mesas pendientes...</div>
      ) : ordenes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100 mx-auto max-w-2xl">
            <div className="bg-green-100 p-6 rounded-full text-green-600 mb-6">
                <Utensils size={48}/>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Todo Cobrado!</h2>
            <p className="text-gray-500 max-w-md text-center">No hay mesas con cuentas pendientes en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {ordenes.map((orden) => (
            <div 
              key={orden.id}
              onClick={() => setOrdenSeleccionada(orden)}
              className="bg-white rounded-2xl shadow-sm cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all border border-gray-100 overflow-hidden group relative"
            >
              {/* Barra lateral morada */}
              <div className="absolute left-0 top-0 bottom-0 w-2 bg-purple-600 group-hover:bg-purple-700 transition-colors"></div>

              <div className="p-6 pl-8">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">MESA</span>
                        <h3 className="text-3xl font-black text-gray-800 leading-none">{orden.mesa_nombre || orden.mesa}</h3>
                    </div>
                    <div className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg text-xs font-black border border-purple-100">
                        #{orden.id}
                    </div>
                </div>

                <div className="mb-6">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Total a Pagar</p>
                    <p className="text-3xl font-black text-gray-900 group-hover:text-purple-700 transition-colors">
                        S/ {parseFloat(orden.total).toFixed(2)}
                    </p>
                </div>

                {/* INFO MOZO */}
                <div className="flex items-center gap-4 text-sm text-gray-500 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-1.5">
                        <User size={16} className="text-gray-400"/>
                        <span className="font-medium truncate max-w-[80px]">{orden.usuario_nombre || 'Mozo'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Clock size={16} className="text-gray-400"/>
                        <span className="font-medium">
                            {new Date(orden.fecha_creacion).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                    </div>
                </div>
              </div>
              
              {/* BOTÓN FALSO VISUAL */}
              <div className="bg-gray-50 p-3 text-center text-xs font-bold text-gray-400 uppercase group-hover:bg-purple-600 group-hover:text-white transition-colors flex items-center justify-center gap-2">
                VER DETALLE Y COBRAR <ArrowLeft className="rotate-180" size={14}/>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- AQUÍ SE ABRE EL MODAL DE COBRO (El que tiene el detalle a la izquierda) --- */}
      {ordenSeleccionada && (
        <CobrarModal 
            orden={ordenSeleccionada}
            onClose={() => setOrdenSeleccionada(null)}
            onPagoExitoso={() => {
                setOrdenSeleccionada(null); 
                fetchOrdenes(); // Recargar lista para que desaparezca la mesa
            }}
        />
      )}

    </div>
  );
};

export default MesasPorCobrarPage;