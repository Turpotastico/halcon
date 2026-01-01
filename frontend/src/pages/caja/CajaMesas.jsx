import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Clock, User, Armchair, DollarSign, AlertTriangle } from 'lucide-react';
import { PagoModal } from './components/PagoModal'; // <--- IMPORTAR MODAL

const CajaMesas = () => {
  const navigate = useNavigate();
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estados para el Modal
  const [selectedOrden, setSelectedOrden] = useState(null);
  const [sesionId, setSesionId] = useState(null); // ID de la sesión de caja

  // --- 1. OBTENER SESIÓN DE CAJA ACTIVA ---
  const fetchSesion = async () => {
    try {
        const token = localStorage.getItem('access_token');
        const res = await axios.get('http://127.0.0.1:8000/api/cajas/activa/', {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.id) {
            setSesionId(res.data.id);
        } else {
            // Si no hay sesión, regresamos al usuario a la pantalla de apertura
            navigate('/caja');
        }
    } catch (error) {
        console.error("Error sesión", error);
    }
  };

  // --- 2. CARGAR ÓRDENES ---
  const fetchOrdenes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get('http://127.0.0.1:8000/api/ordenes/?estado=PENDIENTE', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrdenes(res.data);
      setLoading(false);
    } catch (error) {
      console.error("Error cargando cuentas", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSesion();
    fetchOrdenes();
    const interval = setInterval(fetchOrdenes, 5000); 
    return () => clearInterval(interval);
  }, []);

  const handlePaymentSuccess = () => {
      fetchOrdenes(); // Recargar lista
      // Opcional: Mostrar notificación extra
  };

  const filteredOrdenes = ordenes.filter(o => 
    o.mesa.toString().includes(searchTerm) || 
    (o.cliente && o.cliente.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      
      {/* MODAL DE PAGO */}
      {selectedOrden && (
          <PagoModal 
              orden={selectedOrden} 
              sesionId={sesionId}
              onClose={() => setSelectedOrden(null)}
              onPaymentSuccess={handlePaymentSuccess}
          />
      )}

      {/* HEADER */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/caja')} className="bg-white p-3 rounded-full shadow hover:bg-gray-50 text-gray-600 transition-colors">
            <ArrowLeft size={24} />
        </button>
        <div>
            <h1 className="text-2xl font-bold text-gray-800">Cuentas por Cobrar</h1>
            <p className="text-gray-500 text-sm">Sesión de Caja #{sesionId}</p>
        </div>
        
        <div className="ml-auto relative w-full max-w-md">
            <Search className="absolute left-3 top-3 text-gray-400" size={20}/>
            <input 
                type="text" placeholder="Buscar..." 
                className="w-full pl-10 pr-4 py-3 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            />
        </div>
      </div>

      {/* GRID */}
      {loading ? (
        <div className="text-center p-10 text-gray-400">Cargando...</div>
      ) : filteredOrdenes.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 opacity-50">
            <Armchair size={64} className="text-gray-300 mb-4"/>
            <p className="text-xl font-bold text-gray-400">Todo cobrado.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredOrdenes.map((orden) => (
                <div 
                    key={orden.id}
                    onClick={() => setSelectedOrden(orden)} // ABRIR MODAL AL CLIC
                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all cursor-pointer border-2 border-transparent hover:border-blue-500 group overflow-hidden relative"
                >
                    <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="bg-blue-100 p-2 rounded-lg text-blue-600 font-bold">M{orden.mesa}</div>
                            <span className="font-mono text-xs text-gray-400">#{orden.id}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500 bg-white px-2 py-1 rounded-full border">
                            <Clock size={12}/> {new Date(orden.fecha_creacion).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                    </div>

                    <div className="p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <User size={18} className="text-gray-400"/>
                            <h3 className="font-bold text-gray-700 truncate">{orden.cliente || 'Cliente General'}</h3>
                        </div>
                        <div className="flex justify-between items-end mt-4">
                            <span className="text-xs font-bold text-gray-400 uppercase">Total</span>
                            <div className="text-2xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                                S/ {orden.total}
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-blue-600 text-white text-center py-3 font-bold uppercase translate-y-full group-hover:translate-y-0 transition-transform absolute bottom-0 w-full flex items-center justify-center gap-2">
                        <DollarSign size={18}/> Cobrar Ahora
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default CajaMesas;