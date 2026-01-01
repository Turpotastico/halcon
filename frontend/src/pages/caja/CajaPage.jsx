import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Wallet, Lock, Unlock, Clock, AlertTriangle, ArrowRight, DollarSign, MinusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import EgresoModal from './components/EgresoModal';

const CajaPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [sesion, setSesion] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [montoInicial, setMontoInicial] = useState('');
  
  // --- ESTADO PARA EL MODAL DE EGRESOS ---
  const [showEgresoModal, setShowEgresoModal] = useState(false); 

  // --- 1. VERIFICAR SI HAY CAJA ABIERTA ---
  const checkSesion = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await axios.get('http://127.0.0.1:8000/api/cajas/activa/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.data && res.data.id) {
        setSesion(res.data);
      } else {
        setSesion(null);
      }
    } catch (error) {
      console.error("Error verificando caja", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkSesion();
  }, []);

  // --- 2. ABRIR CAJA ---
  const handleAbrirCaja = async (e) => {
    e.preventDefault();
    if (!montoInicial) return Swal.fire('Error', 'Ingresa el monto inicial', 'warning');

    try {
      const token = localStorage.getItem('access_token');
      await axios.post('http://127.0.0.1:8000/api/cajas/', {
        monto_inicial: montoInicial,
        estado: 'ABIERTA'
      }, { headers: { Authorization: `Bearer ${token}` } });

      Swal.fire('¡Caja Abierta!', 'El turno ha comenzado correctamente.', 'success');
      checkSesion(); 
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudo abrir la caja', 'error');
    }
  };

  // --- 3. CERRAR CAJA ---
  const handleCerrarCaja = async () => {
    const { value: montoReal } = await Swal.fire({
      title: 'Cierre de Caja',
      text: `Iniciaste con S/ ${sesion.monto_inicial}. Ingrese su conteo de EFECTIVO:`,
      input: 'number',
      inputPlaceholder: '0.00',
      showCancelButton: true,
      confirmButtonText: 'Cerrar Turno',
      confirmButtonColor: '#d33',
      inputValidator: (val) => !val && 'Ingrese el monto'
    });

    if (montoReal) {
      try {
        const token = localStorage.getItem('access_token');
        
        // 1. Enviamos el cierre
        const response = await axios.patch(`http://127.0.0.1:8000/api/cajas/${sesion.id}/`, {
            monto_final_real: montoReal,
            estado: 'CERRADA'
        }, { headers: { Authorization: `Bearer ${token}` } });

        // 2. Leemos la respuesta del Backend
        const datosCierre = response.data;
        const diferencia = parseFloat(datosCierre.diferencia);
        
        // 3. Resultados visuales
        let mensajeTitulo = 'Caja Cuadrada Perfecta 👏';
        let mensajeIcono = 'success';
        
        if (diferencia < 0) {
            mensajeTitulo = `¡FALTANTE DE DINERO! ⚠️`;
            mensajeIcono = 'error';
        } else if (diferencia > 0) {
            mensajeTitulo = `SOBRANTE DE DINERO 🧐`;
            mensajeIcono = 'warning';
        }

        await Swal.fire({
            title: mensajeTitulo,
            html: `
                <div class="text-left bg-gray-50 p-4 rounded">
                    <p>Esperado (Sistema): <b>S/ ${datosCierre.monto_final_sistema}</b></p>
                    <p>Real (Tu Conteo): <b>S/ ${datosCierre.monto_final_real}</b></p>
                    <hr class="my-2"/>
                    <p class="text-xl font-bold ${diferencia < 0 ? 'text-red-600' : diferencia > 0 ? 'text-blue-600' : 'text-green-600'}">
                        Diferencia: S/ ${diferencia.toFixed(2)}
                    </p>
                </div>
            `,
            icon: mensajeIcono
        });

        setSesion(null);
        setMontoInicial('');
      } catch (error) {
        Swal.fire('Error', 'No se pudo cerrar la caja', 'error');
      }
    }
  };

  if (loading) return <div className="p-10 text-center">Cargando estado de caja...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex items-center justify-center">
      
      {/* --- AQUÍ RENDERIZAMOS EL MODAL DE EGRESOS --- */}
      {showEgresoModal && sesion && (
        <EgresoModal 
            sesionId={sesion.id}
            onClose={() => setShowEgresoModal(false)}
            onSuccess={() => {
                // Opcional: Aquí podrías recargar datos si quisieras mostrar un resumen de gastos
                checkSesion();
            }}
        />
      )}

      {!sesion ? (
        // --- VISTA CAJA CERRADA ---
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border-t-8 border-red-500 animate-in fade-in zoom-in duration-300">
          <div className="flex justify-center mb-6">
            <div className="bg-red-100 p-4 rounded-full text-red-600">
                <Lock size={48} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-gray-800 mb-2">Caja Cerrada</h1>
          <p className="text-gray-500 text-center mb-8">Debes abrir un turno para poder cobrar.</p>

          <form onSubmit={handleAbrirCaja}>
            <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Monto Inicial (Sencillo)</label>
                <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-400">S/</span>
                    <input 
                        type="number" step="0.10"
                        className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl text-xl font-bold text-gray-700 focus:border-green-500 outline-none transition-colors"
                        placeholder="0.00"
                        value={montoInicial}
                        onChange={(e) => setMontoInicial(e.target.value)}
                        autoFocus
                    />
                </div>
            </div>
            <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform active:scale-95">
                <Unlock size={20}/> ABRIR TURNO
            </button>
          </form>
        </div>

      ) : (
        
        // --- VISTA CAJA ABIERTA ---
        <div className="max-w-4xl w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6 border-l-8 border-green-500">
                <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="bg-green-100 p-2 rounded-lg text-green-700"><Wallet size={24}/></div>
                            <h1 className="text-3xl font-bold text-gray-800">Caja Abierta</h1>
                        </div>
                        <p className="text-gray-500 flex items-center gap-2">
                            <Clock size={16}/> Abierto desde: {new Date(sesion.fecha_apertura).toLocaleString()}
                        </p>
                        <p className="text-gray-500 mt-1 font-medium">
                            Responsable: <span className="text-blue-600 font-bold uppercase">
                                {sesion.usuario_nombre || user?.nombres || user?.username || 'Usuario'}
                            </span>
                        </p>
                    </div>

                    <div className="text-right bg-gray-50 p-4 rounded-xl border border-gray-200 min-w-[200px]">
                        <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Fondo Inicial</span>
                        <span className="text-3xl font-bold text-gray-800">S/ {sesion.monto_inicial}</span>
                    </div>
                </div>

                <div className="bg-gray-50 p-6 border-t border-gray-200 flex flex-wrap gap-4 justify-end">
                    
                    {/* BOTÓN COBRAR (AZUL) */}
                    <button 
                        onClick={() => navigate('/caja/cobrar')}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-xl font-bold shadow-md flex items-center justify-center gap-2 transition-transform active:scale-95">
                        <DollarSign size={20}/> IR A COBRAR MESAS <ArrowRight size={20}/>
                    </button>

                    {/* BOTÓN NUEVO: EGRESO (NARANJA) */}
                    <button 
                        onClick={() => setShowEgresoModal(true)}
                        className="bg-orange-100 hover:bg-orange-200 text-orange-700 px-6 py-4 rounded-xl font-bold border border-orange-200 flex items-center gap-2 transition-colors"
                    >
                        <MinusCircle size={20}/> REGISTRAR GASTO
                    </button>

                    {/* BOTÓN CERRAR CAJA (ROJO) */}
                    <button 
                        onClick={handleCerrarCaja}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-6 py-4 rounded-xl font-bold border border-red-200 flex items-center gap-2"
                    >
                        <Lock size={20}/> CERRAR CAJA
                    </button>
                </div>
            </div>

            <div className="flex items-start gap-3 bg-blue-50 text-blue-800 p-4 rounded-xl border border-blue-200">
                <AlertTriangle className="shrink-0 mt-0.5" size={20}/>
                <div>
                    <h4 className="font-bold">Información Importante</h4>
                    <p className="text-sm opacity-80">Recuerda registrar todos los egresos de dinero (compras, pagos) para un cuadre exacto.</p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CajaPage;