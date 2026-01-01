import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { X, CreditCard, Banknote, Smartphone, CheckCircle, ShoppingBag } from 'lucide-react';

const CobrarModal = ({ orden, onClose, onPagoExitoso }) => {
  const [detalles, setDetalles] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Estados para el Pago
  const [metodoPago, setMetodoPago] = useState('EFECTIVO'); 
  const [montoRecibido, setMontoRecibido] = useState('');
  const [vuelto, setVuelto] = useState(0);

  // 1. Cargar detalles del consumo
  useEffect(() => {
    const fetchDetalles = async () => {
      if (!orden?.id) return;
      try {
        const token = localStorage.getItem('access_token');
        console.log("Solicitando detalles para orden:", orden.id);
        const res = await axios.get(`http://127.0.0.1:8000/api/detalles/?orden=${orden.id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("Datos recibidos:", res.data); // Mira la consola del navegador para depurar
        setDetalles(res.data);
      } catch (error) {
        console.error("Error al cargar consumo", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetalles();
  }, [orden]);

  // 2. Calcular Vuelto
  useEffect(() => {
    const recibido = parseFloat(montoRecibido) || 0;
    const total = parseFloat(orden.total);
    setVuelto(recibido - total);
  }, [montoRecibido, orden.total]);

  // 3. Procesar el Cobro
  const handleCobrar = async () => {
    if (metodoPago === 'EFECTIVO' && parseFloat(montoRecibido) < parseFloat(orden.total)) {
        return Swal.fire('Monto Insuficiente', 'El dinero recibido es menor al total.', 'warning');
    }

    try {
        const token = localStorage.getItem('access_token');
        // Definimos la configuración con el token una sola vez
        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 1. Registrar el Pago
        await axios.post('http://127.0.0.1:8000/api/pagos/', {
            orden: orden.id,
            monto: orden.total,
            metodo_pago: metodoPago,
        }, config);

        // 2. Actualizar Orden (Agregamos 'config' para el token)
        await axios.patch(`http://127.0.0.1:8000/api/ordenes/${orden.id}/`, 
            { estado: 'PAGADO' }, 
            config
        );

        // 3. Liberar Mesa (Agregamos 'config' para el token)
        await axios.patch(`http://127.0.0.1:8000/api/mesas/${orden.mesa}/`, 
            { estado: 'LIBRE' }, 
            config
        );

        Swal.fire({
            title: '¡Pago Confirmado!',
            text: `Mesa liberada correctamente.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
        });
        
        onPagoExitoso();
        onClose();

    } catch (error) {
        console.error("Detalle del error:", error.response?.data);
        
        // Si el backend envía un mensaje de error específico, lo mostramos
        const mensajeServidor = error.response?.data?.error || error.response?.data?.detail;
        
        Swal.fire(
            'Error', 
            mensajeServidor || 'No se pudo completar el proceso de cobro.', 
            'error'
        );
    }
};

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[85vh] md:h-auto">
        
        {/* HEADER */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
            <div>
                <h2 className="text-lg font-bold flex items-center gap-2">
                   <ShoppingBag size={20}/> Cobrar Mesa {orden.mesa_nombre || orden.mesa}
                </h2>
                <p className="text-xs text-slate-400 uppercase tracking-wider pl-7">
                    Mozo: {orden.usuario_nombre || '...'}
                </p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
            
            {/* --- IZQUIERDA: DETALLE (CON CORRECCIÓN DE DATOS) --- */}
            <div className="w-full md:w-3/5 bg-white flex flex-col border-r border-gray-200">
                <div className="p-4 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">Detalle del Consumo</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-0">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-white text-gray-500 font-bold text-xs uppercase sticky top-0 border-b border-gray-100 z-10">
                            <tr>
                                <th className="p-3 pl-6 w-16">Cant</th>
                                <th className="p-3">Producto</th>
                                <th className="p-3 text-right">P.Unid</th>
                                <th className="p-3 text-right pr-6">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-400">Cargando detalles...</td></tr>
                            ) : detalles.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-400 italic">No se encontraron productos en esta orden.</td></tr>
                            ) : detalles.map((item, idx) => {
                                // --- LÓGICA DE RESCATE DE DATOS ---
                                // Intentamos obtener el nombre de varias formas
                                const nombre = item.producto_nombre || item.nombre || (item.producto && item.producto.nombre) || 'Producto sin nombre';
                                const precio = parseFloat(item.precio_unitario || item.precio || 0);
                                const subtotal = parseFloat(item.subtotal || (precio * item.cantidad) || 0);
                                
                                return (
                                    <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                                        <td className="p-3 pl-6 font-bold text-gray-800">{item.cantidad}</td>
                                        <td className="p-3 text-gray-700 font-medium">{nombre}</td>
                                        <td className="p-3 text-right text-gray-400">S/ {precio.toFixed(2)}</td>
                                        <td className="p-3 text-right pr-6 font-bold text-gray-800">S/ {subtotal.toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
                    <span className="font-bold text-gray-500 text-xs uppercase">Items: {detalles.length}</span>
                    <div className="flex items-baseline gap-2">
                         <span className="text-sm font-bold text-gray-600">SUBTOTAL</span>
                         <span className="font-bold text-gray-900 text-lg">S/ {parseFloat(orden.total).toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* --- DERECHA: PAGO --- */}
            <div className="w-full md:w-2/5 p-6 bg-white flex flex-col justify-between relative shadow-[0_0_20px_rgba(0,0,0,0.05)] z-20">
                
                <div className="text-center mb-6 pt-4">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Total a Pagar</p>
                    <p className="text-5xl font-black text-slate-800 tracking-tight">S/{parseFloat(orden.total).toFixed(2)}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                    <button 
                        onClick={() => setMetodoPago('EFECTIVO')}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${metodoPago === 'EFECTIVO' ? 'bg-green-50 border-green-500 text-green-700 shadow-sm ring-1 ring-green-500' : 'border-gray-100 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <Banknote className="mb-1" size={24}/>
                        <span className="text-sm font-bold">Efectivo</span>
                    </button>
                    <button 
                        onClick={() => { setMetodoPago('YAPE'); setMontoRecibido(orden.total); }}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${metodoPago === 'YAPE' ? 'bg-purple-50 border-purple-500 text-purple-700 shadow-sm ring-1 ring-purple-500' : 'border-gray-100 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <Smartphone className="mb-1" size={24}/>
                        <span className="text-sm font-bold">Yape</span>
                    </button>
                    <button 
                        onClick={() => { setMetodoPago('PLIN'); setMontoRecibido(orden.total); }}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${metodoPago === 'PLIN' ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm ring-1 ring-blue-500' : 'border-gray-100 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <Smartphone className="mb-1" size={24}/>
                        <span className="text-sm font-bold">Plin</span>
                    </button>
                    <button 
                        onClick={() => { setMetodoPago('TARJETA'); setMontoRecibido(orden.total); }}
                        className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-all ${metodoPago === 'TARJETA' ? 'bg-gray-50 border-gray-400 text-gray-700 shadow-sm ring-1 ring-gray-400' : 'border-gray-100 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <CreditCard className="mb-1" size={24}/>
                        <span className="text-sm font-bold">Tarjeta</span>
                    </button>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4 h-32 flex flex-col justify-center">
                    {metodoPago === 'EFECTIVO' ? (
                        <>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Dinero Recibido</label>
                            </div>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-400 font-bold text-lg">S/</span>
                                <input 
                                    type="number" 
                                    className="w-full text-2xl font-bold bg-white border border-gray-300 rounded-lg py-2 pl-10 pr-3 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all text-gray-800"
                                    placeholder="0.00"
                                    value={montoRecibido}
                                    onChange={(e) => setMontoRecibido(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-200">
                                <span className="font-bold text-gray-600 text-sm">Vuelto:</span>
                                <span className={`font-black text-xl ${vuelto < 0 ? 'text-red-500' : 'text-slate-800'}`}>
                                    S/ {vuelto >= 0 ? vuelto.toFixed(2) : '---'}
                                </span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center">
                            <CheckCircle className="mx-auto text-green-500 mb-2" size={32}/>
                            <p className="text-sm font-medium text-gray-600">Cobro exacto vía {metodoPago}</p>
                            <p className="text-xs text-gray-400 mt-1">No requiere cálculo de vuelto</p>
                        </div>
                    )}
                </div>

                <button 
                    onClick={handleCobrar}
                    disabled={metodoPago === 'EFECTIVO' && vuelto < 0}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl active:scale-95"
                >
                    <CheckCircle size={20}/> CONFIRMAR PAGO
                </button>
                
            </div>
        </div>
      </div>
    </div>
  );
};

export default CobrarModal;