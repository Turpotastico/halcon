import React, { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { X, Save, DollarSign, FileText } from 'lucide-react';

const EgresoModal = ({ sesionId, onClose, onSuccess }) => {
    const [monto, setMonto] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!monto || !descripcion) {
            return Swal.fire('Faltan datos', 'Ingresa el monto y la razón del gasto', 'warning');
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            
            await axios.post('http://127.0.0.1:8000/api/egresos/', {
                caja: sesionId,
                monto: monto,
                descripcion: descripcion,
                fecha: new Date().toISOString()
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            Swal.fire('Registrado', 'El egreso se guardó correctamente.', 'success');
            onSuccess(); 
            onClose();   
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'No se pudo registrar el egreso', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                
                {/* HEADER */}
                <div className="bg-orange-600 p-4 flex justify-between items-center">
                    <h2 className="text-white font-bold text-lg flex items-center gap-2">
                        <DollarSign className="text-orange-200"/> Registrar Salida de Dinero
                    </h2>
                    <button onClick={onClose} className="text-white/80 hover:text-white">
                        <X size={24} />
                    </button>
                </div>

                {/* FORMULARIO */}
                <form onSubmit={handleSubmit} className="p-6">
                    
                    {/* MONTO */}
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Monto a retirar (S/)</label>
                        <input 
                            type="number" step="0.10"
                            className="w-full text-2xl font-bold p-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 outline-none text-right"
                            placeholder="0.00"
                            value={monto}
                            onChange={e => setMonto(e.target.value)}
                            autoFocus
                        />
                    </div>

                    {/* DESCRIPCION */}
                    <div className="mb-6">
                        <label className="block text-sm font-bold text-gray-700 mb-1">Motivo / Descripción</label>
                        <div className="relative">
                            <FileText className="absolute left-3 top-3 text-gray-400" size={20}/>
                            <textarea 
                                rows="3"
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-200 outline-none resize-none"
                                placeholder="Ej: Compra de hielo, Pago de luz, Adelanto mozo..."
                                value={descripcion}
                                onChange={e => setDescripcion(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* BOTONES */}
                    <div className="flex gap-3">
                        <button type="button" onClick={onClose} className="flex-1 py-3 border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50">
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all"
                        >
                            {loading ? 'Guardando...' : <><Save size={20}/> GUARDAR EGRESO</>}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default EgresoModal;