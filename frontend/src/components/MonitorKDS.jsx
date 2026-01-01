/* ==========================================================================
   SECCIÓN 1: IMPORTACIONES Y DEPENDENCIAS
   ========================================================================== */
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

// Iconos de Lucide
import { 
  RefreshCw, History, Clock, CheckCircle, MessageSquare, 
  User, Hash, Layers, ChefHat, Beer, Wine 
} from 'lucide-react';

/* ==========================================================================
   SECCIÓN 2: CONFIGURACIÓN DE ESTILOS Y TEMAS
   Definimos los colores e iconos para cada variante (Cocina vs Barra).
   ========================================================================== */
const THEMES = {
  barra: {
    icon: <Beer size={28} />,
    mainColor: 'bg-blue-600',       // Color principal (Header)
    lightColor: 'bg-blue-100',      // Fondo de etiquetas
    textColor: 'text-blue-700',     // Texto de etiquetas
    btnBg: 'bg-green-500',          // Botón de acción (Normal)
    btnHover: 'hover:bg-green-600', // Hover del botón
    emptyIcon: <Wine size={32}/>
  },
  cocina: { // Default
    icon: <ChefHat size={28} />,
    mainColor: 'bg-orange-500',
    lightColor: 'bg-orange-100',
    textColor: 'text-orange-700',
    btnBg: 'bg-green-500',
    btnHover: 'hover:bg-green-600',
    emptyIcon: <ChefHat size={32}/>
  }
};

/* ==========================================================================
   SECCIÓN 3: COMPONENTE PRINCIPAL
   Recibe props para personalizar el comportamiento:
   - title: Título del monitor (ej: "Cocina")
   - variant: 'cocina' o 'barra' (para los colores)
   - categoryFilter: Función específica para filtrar qué productos mostrar
   ========================================================================== */
const MonitorKDS = ({ title, variant, categoryFilter }) => {
  
  /* --------------------------------------------------------------------------
     3.1. DEFINICIÓN DE ESTADOS (STATE MANAGEMENT)
     -------------------------------------------------------------------------- */
  
  const [items, setItems] = useState([]);           // Lista de pedidos
  const [loading, setLoading] = useState(true);     // Spinner de carga
  const [lastUpdate, setLastUpdate] = useState(new Date()); // Hora última act.
  
  // Control de Vistas
  const [activeTab, setActiveTab] = useState('PENDIENTES'); // 'PENDIENTES' | 'HISTORIAL'
  const [isGrouped, setIsGrouped] = useState(false);        // Agrupación de platos

  // Selección del tema visual
  const theme = THEMES[variant] || THEMES.cocina;

  /* --------------------------------------------------------------------------
     3.2. FUNCIONES AUXILIARES (HELPERS)
     -------------------------------------------------------------------------- */
  
  // Verifica si una fecha corresponde al día de hoy
  const isToday = (dateString) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  /* ==========================================================================
     SECCIÓN 4: LÓGICA DE DATOS (API & FILTROS)
     Aquí se hace la petición al servidor y se aplican las reglas de negocio.
     ========================================================================== */
  
  const fetchData = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // 1. Petición GET al Backend
      const resDetalles = await axios.get('http://127.0.0.1:8000/api/detalles/', config);
      
      // 2. Aplicación de Filtros
      const filtrados = resDetalles.data.filter(item => {
        // A) Filtro por Categoría (Inyectado desde el componente padre)
        const pasaFiltroCategoria = categoryFilter ? categoryFilter(item) : true;

        // B) Filtro por Estado (Pendiente vs Listo)
        let coincideEstado = false;
        if (activeTab === 'PENDIENTES') {
            // En pendientes mostramos TODO lo que no esté listo
            coincideEstado = item.estado !== 'LISTO';
        } else {
            // En historial solo mostramos lo LISTO y que sea de HOY
            const fechaItem = item.fecha || item.fecha_creacion || item.created_at;
            coincideEstado = item.estado === 'LISTO' && isToday(fechaItem);
        }

        return pasaFiltroCategoria && coincideEstado;
      });

      // 3. Ordenamiento (FIFO: First In, First Out)
      setItems(filtrados.sort((a, b) => a.id - b.id));
      
      // 4. Actualizar UI
      setLastUpdate(new Date());
      setLoading(false);

    } catch (error) {
      console.error("Error cargando KDS", error);
      setLoading(false);
    }
  }, [activeTab, categoryFilter]);

  // Hook para auto-refrescar cada 10 segundos
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); 
    return () => clearInterval(interval);
  }, [fetchData]);

  /* ==========================================================================
     SECCIÓN 5: LÓGICA DE AGRUPACIÓN (GROUPING)
     Transforma la lista plana en una lista agrupada por nombre y nota.
     ========================================================================== */
  
  const displayItems = useMemo(() => {
    // Si no está activo el modo agrupar, devolvemos la lista normal
    if (!isGrouped) return items;

    const groups = {};
    
    items.forEach(item => {
      // Clave Única = Nombre + Nota Normalizada
      const normalizedNote = item.nota ? item.nota.trim().toLowerCase() : '';
      const key = `${item.producto_nombre}|${normalizedNote}`;

      if (!groups[key]) {
        groups[key] = {
          ...item,           // Copiamos todas las propiedades del primer item
          cantidad: 0,       // Reiniciamos el contador
          ids: [],           // Array para guardar TODOS los IDs de este grupo
          isGroupedRow: true // Bandera para saber que es un grupo visualmente
        };
      }
      // Acumulamos cantidad y guardamos ID
      groups[key].cantidad += item.cantidad;
      groups[key].ids.push(item.id);
    });

    return Object.values(groups);
  }, [items, isGrouped]);

  /* ==========================================================================
     SECCIÓN 6: MANEJADORES DE ACCIÓN (HANDLERS)
     Marcar como listo (Individual o por Lote).
     ========================================================================== */
  
  const handleUpdateStatus = async (ids, nombre, isBatch) => {
    try {
      const token = localStorage.getItem('access_token');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      
      // Convertimos siempre a array para manejar batch y single igual
      const idArray = Array.isArray(ids) ? ids : [ids];
      
      // Enviamos peticiones en paralelo para velocidad
      await Promise.all(idArray.map(id => 
        axios.patch(`http://127.0.0.1:8000/api/detalles/${id}/`, { estado: 'LISTO' }, config)
      ));

      // Feedback al usuario
      Swal.fire({
        icon: 'success',
        title: isBatch ? '¡Grupo Terminado!' : `${nombre} listo`,
        text: isBatch ? 'Se actualizaron todos los items del grupo.' : '',
        toast: !isBatch,
        position: isBatch ? 'center' : 'top-end',
        showConfirmButton: false,
        timer: 1500
      });
      
      fetchData(); // Recarga inmediata
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'No se pudo actualizar el estado', 'error');
    }
  };

  /* ==========================================================================
     SECCIÓN 7: RENDERIZADO (UI)
     ========================================================================== */
  
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col p-4">
      
      {/* --- 7.1 HEADER Y CONTROLES --- */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200 gap-4">
        
        {/* Título e Icono */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className={`p-2 rounded-lg text-white ${activeTab === 'PENDIENTES' ? theme.mainColor : 'bg-green-600'}`}>
            {activeTab === 'PENDIENTES' ? theme.icon : <History size={28} />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{title}</h1>
            <p className="text-gray-500 text-xs flex items-center gap-1">
              <Clock size={12} /> Actualizado: {lastUpdate.toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Botonera Central */}
        <div className="flex items-center gap-4">
            
            {/* Botón Agrupar/Desagrupar */}
            <button 
                onClick={() => setIsGrouped(!isGrouped)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-bold text-sm transition-all border ${
                    isGrouped 
                    ? 'bg-purple-600 text-white border-purple-600 shadow-md' 
                    : 'bg-white text-purple-600 border-purple-200 hover:bg-purple-50'
                }`}
            >
                <Layers size={18} />
                {isGrouped ? 'DESAGRUPAR' : 'AGRUPAR'}
            </button>

            {/* Selector de Pestañas (Tabs) */}
            <div className="flex bg-gray-100 p-1 rounded-lg">
                <button onClick={() => setActiveTab('PENDIENTES')}
                    className={`px-4 py-2 rounded-md font-bold text-sm transition-all ${
                        activeTab === 'PENDIENTES' ? `bg-white ${theme.textColor} shadow` : 'text-gray-500'
                    }`}>
                    PENDIENTES
                </button>
                <button onClick={() => setActiveTab('HISTORIAL')}
                    className={`px-4 py-2 rounded-md font-bold text-sm transition-all ${
                        activeTab === 'HISTORIAL' ? 'bg-white text-green-600 shadow' : 'text-gray-500'
                    }`}>
                    TERMINADOS (HOY)
                </button>
            </div>
        </div>

        {/* Botón Refrescar Manual */}
        <button onClick={() => { setLoading(true); fetchData(); }} className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-600">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* --- 7.2 TABLA DE DATOS --- */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1">
        <div className="overflow-x-auto h-full">
          <table className="w-full text-left border-collapse">
            
            {/* Cabecera de Tabla */}
            <thead className="bg-gray-50 text-gray-600 text-sm uppercase sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="p-4 border-b font-bold"><User size={16} className="inline mr-1"/> Mozo</th>
                <th className="p-4 border-b font-bold"><Hash size={16} className="inline mr-1"/> Mesa</th>
                <th className="p-4 border-b font-bold text-center">Cant.</th>
                <th className="p-4 border-b font-bold"><Clock size={16} className="inline mr-1"/> Hora</th>
                <th className="p-4 border-b font-bold">Producto</th>
                <th className="p-4 border-b font-bold">Estado</th>
                <th className="p-4 border-b font-bold"><MessageSquare size={16} className="inline mr-1"/> Nota</th>
                {activeTab === 'PENDIENTES' && <th className="p-4 border-b font-bold text-center">Acción</th>}
              </tr>
            </thead>

            {/* Cuerpo de Tabla */}
            <tbody className="text-gray-700 divide-y divide-gray-100">
              {displayItems.length === 0 ? (
                // Estado Vacío
                <tr>
                  <td colSpan="8" className="p-10 text-center text-gray-400 italic">
                    <div className="flex flex-col items-center gap-3 opacity-50 mt-10">
                        {theme.emptyIcon}
                        <span className="text-lg font-medium">
                            {activeTab === 'PENDIENTES' ? '¡Todo limpio! No hay pedidos pendientes.' : 'No hay pedidos terminados hoy.'}
                        </span>
                    </div>
                  </td>
                </tr>
              ) : (
                // Filas de Items
                displayItems.map((item, index) => (
                  <tr key={isGrouped ? `grp-${index}` : item.id} className="hover:bg-gray-50 transition-colors">
                    
                    {/* COLUMNA: MOZO (Oculta si agrupado) */}
                    <td className="p-4 font-medium text-blue-600 uppercase text-xs">
                        {!isGrouped && (item.mozo_nombre || 'SISTEMA')}
                    </td>

                    {/* COLUMNA: MESA (Oculta si agrupado) */}
                    <td className="p-4">
                        {!isGrouped && (
                            <span className="bg-gray-800 text-white px-2 py-1 rounded text-xs font-bold">
                                {item.mesa_codigo || '?'}
                            </span>
                        )}
                    </td>

                    {/* COLUMNA: CANTIDAD (Destacada si agrupado) */}
                    <td className="p-4 text-center">
                      <span className={`font-black ${isGrouped ? 'text-purple-600 text-2xl' : 'text-lg text-gray-800'}`}>
                        {item.cantidad}
                      </span>
                    </td>

                    {/* COLUMNA: HORA */}
                    <td className="p-4 font-mono font-bold text-gray-500 text-xs">
                        {!isGrouped && (item.hora_pedido || '--:--')}
                    </td>
                    
                    {/* COLUMNA: PRODUCTO */}
                    <td className="p-4 font-bold text-gray-900 uppercase">
                        {item.producto_nombre}
                        {isGrouped && <span className="ml-2 text-[10px] bg-purple-100 text-purple-600 px-1 rounded border border-purple-200">AGRUPADO</span>}
                    </td>

                    {/* COLUMNA: ESTADO */}
                    <td className="p-4">
                        {!isGrouped && (
                            <span className={`text-[10px] px-2 py-1 rounded-full font-bold ${
                                item.estado === 'LISTO' ? 'bg-green-100 text-green-700' : `${theme.lightColor} ${theme.textColor}`
                            }`}>
                                {item.estado}
                            </span>
                        )}
                    </td>

                    {/* COLUMNA: NOTA */}
                    <td className="p-4 text-sm text-gray-600 italic">
                      {item.nota ? (
                         <span className="bg-yellow-50 text-yellow-800 px-2 py-1 rounded border border-yellow-200 text-xs font-semibold">
                            ⚠️ {item.nota}
                         </span>
                      ) : (
                         <span className="text-gray-300 italic text-xs">--</span>
                      )}
                    </td>

                    {/* COLUMNA: ACCIÓN (BOTÓN) */}
                    {activeTab === 'PENDIENTES' && (
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => isGrouped 
                              ? handleUpdateStatus(item.ids, item.producto_nombre, true) 
                              : handleUpdateStatus(item.id, item.producto_nombre, false)
                          }
                          className={`px-3 py-2 rounded-lg shadow-md transition-transform active:scale-95 flex items-center gap-2 mx-auto text-white font-bold text-xs uppercase tracking-wide
                            ${isGrouped 
                                ? 'bg-purple-600 hover:bg-purple-700 w-full justify-center' 
                                : `${theme.btnBg} ${theme.btnHover}`}`}
                        >
                          <CheckCircle size={16} />
                          {isGrouped ? 'TERMINAR GRUPO' : 'LISTO'}
                        </button>
                      </td>
                    )}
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

export default MonitorKDS;