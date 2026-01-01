import React, { useState } from 'react';
import { X, DollarSign, CreditCard, Smartphone, Banknote, CheckCircle, Calculator } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

export const PagoModal = ({ orden, sesionId, onClose, onPaymentSuccess }) => {
  const [metodo, setMetodo] = useState('EFECTIVO');
  const [montoRecibido, setMontoRecibido] = useState('');
  const [referencia, setReferencia] = useState('');
  const [loading, setLoading] = useState(false);

  const total = parseFloat(orden.total);
  const recibido = parseFloat(montoRecibido) || 0;
  const vuelto = recibido - total;

  const metodos = [
    { id: 'EFECTIVO', icon: <Banknote />, label: 'Efectivo', color: 'bg-green-100 text-green-700 border-green-200' },
    { id: 'YAPE', icon: <Smartphone />, label: 'Yape', color: 'bg-purple-100 text-purple-700 border-purple-200' },
    { id: 'PLIN', icon: <Smartphone />, label: 'Plin', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { id: 'TARJETA', icon: <CreditCard />, label: 'Tarjeta', color: 'bg-gray-100 text-gray-700 border-gray-200' },
  ];

  const handleCobrar = async () => {
    // Validaciones
    if (!sesionId) return Swal.fire('Error', 'No hay sesión de caja activa', 'error');
    if (metodo === 'EFECTIVO' && recibido < total) {
        return Swal.fire('Error', `Falta dinero. El total es S/ ${total}`, 'warning');
    }

    setLoading(true);
    try {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        // 1. REGISTRAR EL PAGO
        await axios.post('http://127.0.0.1:8000/api/pagos/', {
            orden: orden.id,
            caja_sesion: sesionId,
            monto: total, // Por ahora cobramos el total exacto
            metodo_pago: metodo,
            referencia: referencia
        }, config);

        // 2. ACTUALIZAR ESTADO DE LA ORDEN A 'PAGADO'
        await axios.patch(`http://127.0.0.1:8000/api/ordenes/${orden.id}/`, {
            estado: 'PAGADO'
        }, config);

        // 3. LIBERAR LA MESA
        await axios.patch(`http://127.0.0.1:8000/api/mesas/${orden.mesa}/`, {
            estado: 'LIBRE'
        }, config);

        // Éxito
        Swal.fire({
            icon: 'success',
            title: '¡Pago Exitoso!',
            text: `Mesa ${orden.mesa} liberada.`,
            timer: 1500,
            showConfirmButton: false
        });

        onPaymentSuccess(); // Avisar al padre para recargar
        onClose();

    } catch (error) {
        console.error(error);
        Swal.fire('Error', 'No se pudo procesar el pago', 'error');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
        <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* HEADER */}
            <div className="bg-gray-900 p-4 text-white flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold">Cobrar Mesa {orden.mesa}</h2>
                    <p className="text-sm opacity-70 uppercase">{orden.cliente || 'Cliente General'}</p>
                </div>
                <button onClick={onClose} className="bg-gray-800 p-2 rounded-full hover:bg-gray-700 transition"><X size={20}/></button>
            </div>

            <div className="p-6 overflow-y-auto">
                
                {/* TOTAL GIGANTE */}
                <div className="text-center mb-6">
                    <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total a Pagar</span>
                    <div className="text-5xl font-black text-gray-800 mt-1 flex justify-center items-start">
                        <span className="text-2xl mt-1 text-gray-400 mr-1">S/</span>
                        {total.toFixed(2)}
                    </div>
                </div>

                {/* SELECTOR DE MÉTODO */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    {metodos.map((m) => (
                        <button
                            key={m.id}
                            onClick={() => setMetodo(m.id)}
                            className={`p-3 rounded-xl border-2 font-bold flex flex-col items-center gap-2 transition-all
                                ${metodo === m.id ? `${m.color} border-current ring-2 ring-offset-1` : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}
                            `}
                        >
                            {m.icon}
                            <span>{m.label}</span>
                        </button>
                    ))}
                </div>

                {/* CALCULADORA DE VUELTO (SOLO EFECTIVO) */}
                {metodo === 'EFECTIVO' && (
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-4 animate-in slide-in-from-top-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Dinero Recibido</label>
                        <div className="relative mb-2">
                            <span className="absolute left-3 top-3 text-gray-400 font-bold">S/</span>
                            <input 
                                type="number" 
                                autoFocus
                                className="w-full pl-8 pr-4 py-2 text-xl font-bold border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                                placeholder={total.toFixed(2)}
                                value={montoRecibido}
                                onChange={e => setMontoRecibido(e.target.value)}
                            />
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                            <span className="font-bold text-gray-500">Vuelto:</span>
                            <span className={`text-xl font-bold ${vuelto < 0 ? 'text-red-500' : 'text-green-600'}`}>
                                S/ {vuelto >= 0 ? vuelto.toFixed(2) : '---'}
                            </span>
                        </div>
                    </div>
                )}

                {/* CAMPO REFERENCIA (YAPE/PLIN/TARJETA) */}
                {metodo !== 'EFECTIVO' && (
                    <div className="mb-4 animate-in slide-in-from-top-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                            {metodo === 'TARJETA' ? 'Número de Lote / Operación (Opcional)' : 'Número de Celular / Operación'}
                        </label>
                        <input 
                            type="text"
                            className="w-full p-3 border rounded-lg bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Ej: 123456"
                            value={referencia}
                            onChange={e => setReferencia(e.target.value)}
                        />
                    </div>
                )}

            </div>

            {/* FOOTER ACCIÓN */}
            <div className="p-4 border-t bg-gray-50">
                <button 
                    onClick={handleCobrar}
                    disabled={loading || (metodo === 'EFECTIVO' && vuelto < 0)}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                    {loading ? 'Procesando...' : (
                        <>
                            <CheckCircle size={24}/> CONFIRMAR PAGO
                        </>
                    )}
                </button>
            </div>
        </div>
    </div>
  );
};