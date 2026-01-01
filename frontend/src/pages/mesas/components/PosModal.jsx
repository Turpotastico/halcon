/* ==========================================================================
   SECCIÓN 1: IMPORTACIONES Y DEPENDENCIAS
   ========================================================================== */
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

// Utilidades
import { generateTicket } from '../../../utils/ticketGenerator';

// Componentes Visuales del POS (Sub-componentes)
import { PosHeader } from './pos/PosHeader';
import { PosInputs } from './pos/PosInputs';
import { PosTable } from './pos/PosTable';
import { PosFooter } from './pos/PosFooter';

// Modales Externos
import { PagoModal } from '../../caja/components/PagoModal'; 

/* ==========================================================================
   SECCIÓN 2: COMPONENTE PRINCIPAL (POS MODAL)
   ========================================================================== */
export const PosModal = ({ mesa, userData, productos, onClose, onOrderSuccess }) => {
  
  /* --------------------------------------------------------------------------
     2.1. DEFINICIÓN DE ESTADOS (STATE MANAGEMENT)
     -------------------------------------------------------------------------- */
  
  // --- Estados del Carrito y Datos de Orden ---
  const [cart, setCart] = useState([]);
  const [itemsToDelete, setItemsToDelete] = useState([]);
  const [existingOrderId, setExistingOrderId] = useState(null);
  const [codComanda, setCodComanda] = useState('...');
  
  // --- Datos de Cabecera y Usuario ---
  const [clienteNombre, setClienteNombre] = useState('');
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [ordenOwner, setOrdenOwner] = useState(null);
  const [ordenOwnerId, setOrdenOwnerId] = useState(null);

  // --- Estados de Inputs (Barra de búsqueda y Agregado) ---
  const [inputCant, setInputCant] = useState(1);
  const [inputSearch, setInputSearch] = useState('');
  const [inputPrecio, setInputPrecio] = useState('');
  const [selectedProd, setSelectedProd] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // --- Estados de UI (Modales superpuestos) ---
  const [showPagoModal, setShowPagoModal] = useState(false);
  const [activeSesionId, setActiveSesionId] = useState(null);
  
  // --- Referencias ---
  const searchRef = useRef(null);

  /* --------------------------------------------------------------------------
     2.2. GESTIÓN DE PERMISOS
     -------------------------------------------------------------------------- */
  const authorizedRoles = ['CAJA', 'CAJERO', 'ADMIN', 'ADMINISTRADOR', 'SUPERADMIN', 'SUPERADMINISTRADOR', 'SUPER USUARIO'];
  const canPay = userData?.rol_nombre && authorizedRoles.includes(userData.rol_nombre.toUpperCase());

  /* ==========================================================================
     SECCIÓN 3: CICLO DE VIDA Y CARGA DE DATOS (USE EFFECT)
     ========================================================================== */
  
  useEffect(() => {
    // A) Reloj en tiempo real
    const updateTime = () => {
        const now = new Date();
        const formatted = now.toISOString().slice(0, 19).replace('T', ' ');
        setCurrentDateTime(formatted);
    };
    updateTime();
    const timerClock = setInterval(updateTime, 1000);

    // B) Carga de Datos de la Mesa (Si está ocupada)
    const loadData = async () => {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` }};

        if (!mesa) return;

        if (mesa.estado === 'OCUPADA') {
            try {
                // 1. Obtener Orden Pendiente
                const resOrden = await axios.get(`http://127.0.0.1:8000/api/ordenes/?mesa=${mesa.id}&estado=PENDIENTE`, config);
                const ordenActual = resOrden.data.length > 0 ? resOrden.data[0] : null;

                if (ordenActual) {
                    // Cargar cabecera
                    setExistingOrderId(ordenActual.id);
                    setCodComanda(ordenActual.id);
                    setClienteNombre(ordenActual.cliente || '');
                    setOrdenOwner(ordenActual.nombre_mozo);
                    setOrdenOwnerId(ordenActual.usuario_creador);

                    // 2. Cargar Detalles (Productos)
                    const resDetalles = await axios.get(`http://127.0.0.1:8000/api/detalles/?orden=${ordenActual.id}`, config);
                    
                    const itemsRecuperados = resDetalles.data.map(d => ({
                        id: d.producto,              
                        nombre: d.producto_nombre || 'Producto', 
                        precio: parseFloat(d.precio_unitario),
                        quantity: d.cantidad,
                        orden: d.orden_check || 'NO', // Estado: SI (en cocina) / NO (nuevo)
                        nota: d.nota || '',
                        estado: d.estado || 'EN ESPERA',
                        dbId: d.id, isNew: false, isModified: false
                    }));
                    
                    // Fusionar con carrito local si hubiera cambios no guardados (opcional, aquí reemplazamos)
                    setCart(prevCart => {
                        const nuevosSinGuardar = prevCart.filter(item => item.isNew);
                        return [...itemsRecuperados, ...nuevosSinGuardar];
                    });
                }
            } catch (error) { console.error("Error cargando mesa", error); }
        } else {
             // Si la mesa está libre, calculamos el siguiente ID posible (visual)
             try {
                const res = await axios.get('http://127.0.0.1:8000/api/ordenes/', config);
                if (res.data.length > 0) {
                    const maxId = Math.max(...res.data.map(o => o.id));
                    setCodComanda(maxId + 1);
                } else { setCodComanda(1); }
            } catch (e) { setCodComanda('?'); }
        }
    };

    loadData();
    
    // Polling: Actualizar datos cada 5s si está ocupada (para ver cambios de cocina)
    let intervalData = null;
    if (mesa && mesa.estado === 'OCUPADA') {
        intervalData = setInterval(loadData, 5000);
    }

    // C) Event Listener para cerrar sugerencias
    const handleClickOutside = (event) => {
        if (searchRef.current && !searchRef.current.contains(event.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    
    return () => { 
        clearInterval(timerClock); 
        if(intervalData) clearInterval(intervalData);
        document.removeEventListener("mousedown", handleClickOutside); 
    };
  }, [mesa]);

  /* ==========================================================================
     SECCIÓN 4: LÓGICA DE NEGOCIO Y CÁLCULOS
     ========================================================================== */

  // --- Cálculos Matemáticos ---
  const calculateTotal = () => cart.reduce((acc, item) => acc + (item.precio * item.quantity), 0);
  const calculateSubtotal = (total) => (total / 1.18);
  const calculateIGV = (total) => (total - (total / 1.18));

  // --- Validación de Estado "Listo para Cobrar" ---
  const allItemsReady = cart.length > 0 && cart.every(item => item.orden === 'SI' && item.estado === 'LISTO');

  // --- Filtros de Búsqueda ---
  const filteredSuggestions = productos.filter(p => 
      p.nombre.toLowerCase().includes(inputSearch.toLowerCase())
  );

  /* ==========================================================================
     SECCIÓN 5: GESTIÓN DEL CARRITO (ADD, DELETE, NOTES)
     ========================================================================== */

  // 5.1 Selección desde el buscador
  const handleSearchChange = (e) => {
    setInputSearch(e.target.value);
    setShowSuggestions(true);
    if (selectedProd && e.target.value !== selectedProd.nombre) { setSelectedProd(null); setInputPrecio(''); }
  };

  const selectProduct = (prod) => {
    setInputSearch(prod.nombre); setInputPrecio(prod.precio); setSelectedProd(prod); setShowSuggestions(false);
  };

  // 5.2 Agregar Item
  const handleAdd = () => {
    if (!inputSearch || !inputPrecio) return Swal.fire('Error', 'Datos incompletos', 'warning');
    setCart([...cart, {
        id: selectedProd ? selectedProd.id : Date.now(),
        nombre: inputSearch, 
        precio: parseFloat(inputPrecio), 
        quantity: parseInt(inputCant) || 1,
        estado: 'EN ESPERA', 
        orden: 'NO', // Importante: Empieza como NO enviado
        nota: '', 
        dbId: null, 
        isNew: true 
    }]);
    // Reset inputs
    setInputSearch(''); setInputPrecio(''); setInputCant(1); setSelectedProd(null);
  };

  // 5.3 Agregar Nota
  const handleAddNote = async (index) => {
    const item = cart[index];
    if (item.orden === 'SI') return Swal.fire('Bloqueado', 'Pedido ya en cocina.', 'info');
    
    const { value: text } = await Swal.fire({
      input: 'textarea', inputLabel: `Nota para ${item.nombre}`, inputValue: item.nota, showCancelButton: true
    });
    
    if (text !== undefined) {
      const newCart = [...cart]; newCart[index].nota = text;
      if (newCart[index].dbId) newCart[index].isModified = true;
      setCart(newCart);
    }
  };

  // 5.4 Eliminar Item (Con Auditoría)
  const handleDeleteItem = async (index) => {
      const item = cart[index]; 
      
      // A) Bloqueo si ya está en cocina
      if (item.orden === 'SI') {
          return Swal.fire('Bloqueado', 'El pedido ya está en cocina y no se puede borrar desde aquí.', 'error');
      }

      // B) Lógica de Auditoría para items guardados
      if (item.dbId) {
          const { value: motivo } = await Swal.fire({
              title: '¿Eliminar este plato?', 
              text: `${item.quantity}x ${item.nombre}`, 
              input: 'textarea', 
              inputPlaceholder: 'Escribe la razón...',
              inputValidator: (v) => !v && 'Debes escribir un motivo obligatorio', 
              showCancelButton: true, 
              confirmButtonColor: '#d33', 
              confirmButtonText: 'Eliminar',
              cancelButtonText: 'Cancelar'
          });

          if (!motivo) return; 

          // Agregamos a cola de eliminación
          setItemsToDelete([...itemsToDelete, {
            id: item.dbId,
            motivo: motivo,
            dataReporte: {
              orden_id: existingOrderId,
              producto_nombre: item.nombre,
              cantidad: item.quantity,
              mesa: mesa.codigo,
              usuario: userData?.nombres || 'Admin',
              mozo: ordenOwner || 'Sin Asignar',
              precio_unitario: item.precio || 0
          }}]);
      }

      // C) Borrado visual
      const newCart = [...cart];
      newCart.splice(index, 1);
      setCart(newCart);
  };

  /* ==========================================================================
     SECCIÓN 6: INTERACCIONES CON API (GUARDAR Y COBRAR)
     ========================================================================== */

  // 6.1 GUARDAR COMANDA (ENVIAR A COCINA/BARRA)
  const handleSubmit = async (shouldCloseAfter = false) => {
    if (cart.length === 0 && itemsToDelete.length === 0) return Swal.fire('Vacío', 'No hay cambios', 'warning');
    
    try {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` }};
        const total = calculateTotal();
        let ordenIdFinal = existingOrderId;

        // A) Crear o Actualizar Cabecera de Orden
        if (!existingOrderId && cart.length > 0) {
            const resOrden = await axios.post('http://127.0.0.1:8000/api/ordenes/', {
                mesa: mesa.id, estado: 'PENDIENTE', total: total.toFixed(2), cliente: clienteNombre
            }, config);
            ordenIdFinal = resOrden.data.id;
        } else if (existingOrderId) {
            await axios.patch(`http://127.0.0.1:8000/api/ordenes/${existingOrderId}/`, { total: total.toFixed(2) }, config);
        }

        // B) Procesar Detalles (Nuevos, Editados, Eliminados)
        const nuevosItems = cart.filter(item => !item.dbId);
        const itemsEditados = cart.filter(item => item.dbId && item.isModified);

        // 1. Guardar Nuevos (Aquí se envía orden_check: 'SI')
        const promesasNuevos = nuevosItems.map(item => axios.post('http://127.0.0.1:8000/api/detalles/', {
            orden: ordenIdFinal, producto: item.id, cantidad: item.quantity, precio_unitario: item.precio,
            subtotal: item.precio * item.quantity, orden_check: 'SI', nota: item.nota, estado: 'EN ESPERA'
        }, config));

        // 2. Actualizar Notas
        const promesasEditados = itemsEditados.map(item => axios.patch(`http://127.0.0.1:8000/api/detalles/${item.dbId}/`, { nota: item.nota }, config));

        // 3. Procesar Eliminaciones (Log + Delete)
        const promesasEliminados = itemsToDelete.map(async (itemDel) => {
            await axios.post('http://127.0.0.1:8000/api/eliminados/', {
                orden_id: itemDel.dataReporte.orden_id, 
                producto_nombre: itemDel.dataReporte.producto_nombre,
                cantidad: itemDel.dataReporte.cantidad, 
                precio: itemDel.dataReporte.precio, 
                motivo: itemDel.motivo,
                usuario: itemDel.dataReporte.usuario, 
                mesa: itemDel.dataReporte.mesa,
                mozo: itemDel.dataReporte.mozo,
                precio_unitario: itemDel.dataReporte.precio_unitario,
            }, config);
            return axios.delete(`http://127.0.0.1:8000/api/detalles/${itemDel.id}/`, config);
        });

        await Promise.all([...promesasNuevos, ...promesasEditados, ...promesasEliminados]);
        
        // C) Actualizar estado de mesa
        if (!existingOrderId && cart.length > 0) await axios.patch(`http://127.0.0.1:8000/api/mesas/${mesa.id}/`, { estado: 'OCUPADA' }, config);
        
        setItemsToDelete([]);
        if (!shouldCloseAfter) onOrderSuccess();
        return ordenIdFinal;
    } catch (error) { 
        console.error(error); Swal.fire('Error', 'Fallo al guardar', 'error'); return null;
    }
  };

  // 6.2 INICIAR PROCESO DE COBRO
  const handlePayClick = async () => {
    // A) Validaciones
    if (!allItemsReady) return Swal.fire('Atención', 'Todos los platos deben estar LISTOS en cocina para poder cobrar.', 'warning');
    if (!canPay) return Swal.fire('Acceso Denegado', 'No tienes permisos para cobrar.', 'error');
    
    // B) Autoguardado
    const hayCambios = cart.some(i => i.isNew || i.isModified) || itemsToDelete.length > 0;
    if (hayCambios) {
        const idGuardado = await handleSubmit(true); 
        if (!idGuardado) return;
    }
    
    if (!existingOrderId && !hayCambios) return Swal.fire('Vacío', 'No hay orden para cobrar', 'warning');

    // C) Verificar Caja Abierta
    try {
        const token = localStorage.getItem('access_token');
        const res = await axios.get('http://127.0.0.1:8000/api/cajas/activa/', {
            headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data && res.data.id) {
            setActiveSesionId(res.data.id);
            setShowPagoModal(true); // -> ABRE EL MODAL DE PAGO
        } else {
            Swal.fire('Caja Cerrada', 'Debes abrir una sesión de caja antes de cobrar.', 'warning');
        }
    } catch (e) {
        console.error(e); Swal.fire('Error', 'No se pudo verificar la caja', 'error');
    }
  };

  /* ==========================================================================
     SECCIÓN 7: BOTONES AUXILIARES (IMPRIMIR, DESCUENTO, EXTRAS)
     ========================================================================== */
  
  // Imprimir Pre-cuenta
  const handlePrintClick = () => {
    if (cart.length === 0) return Swal.fire('Info', 'No hay productos para imprimir', 'info');
    
    const ordenParaTicket = {
        id: existingOrderId || 'PRE-CUENTA',
        cliente: clienteNombre,
        total: calculateTotal().toFixed(2),
        mesa: mesa
    };
    generateTicket(ordenParaTicket, cart);
  };

  // Funciones futuras
  const handleDiscountClick = () => Swal.fire('Descuento', 'Próximamente', 'info');
  const handleExtraClick = () => Swal.fire('Extras', 'Seleccionar salsas/extras', 'info');
  const handlePayAndCloseFooter = () => handlePayClick();

  // Datos preparados para el Modal de Pago
  const ordenDataForModal = {
      id: existingOrderId,
      total: calculateTotal().toFixed(2),
      mesa: mesa.id,
      cliente: clienteNombre
  };

  /* ==========================================================================
     SECCIÓN 8: RENDERIZADO VISUAL (JSX)
     ========================================================================== */
  
  // Verificación de seguridad
  if (!PosHeader || !PosInputs || !PosTable || !PosFooter) {
      return <div className="bg-red-500 text-white p-4">Error Crítico: Faltan componentes en carpeta './pos'</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 animate-in fade-in">
        
        {/* --- 8.1 MODAL DE PAGO (CAPA SUPERIOR) --- */}
        {showPagoModal && activeSesionId && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center">
                <PagoModal 
                    orden={ordenDataForModal}
                    sesionId={activeSesionId}
                    onClose={() => setShowPagoModal(false)}
                    onPaymentSuccess={() => {
                        // LÓGICA DE IMPRESIÓN AUTOMÁTICA AL COBRAR
                        const ordenFinal = {
                            id: existingOrderId,
                            cliente: clienteNombre,
                            total: calculateTotal().toFixed(2),
                            mesa: mesa
                        };
                        generateTicket(ordenFinal, cart); // <--- IMPRIME TICKET

                        setShowPagoModal(false);
                        onOrderSuccess(); 
                        onClose(); 
                    }}
                />
            </div>
        )}

        {/* --- 8.2 MODAL PRINCIPAL POS --- */}
        <div className="bg-white w-full max-w-5xl rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] relative">
            
            {/* Header: Info de mesa, mozo, cliente */}
            <PosHeader 
                mesa={mesa} 
                codComanda={codComanda} 
                userData={userData} 
                currentDateTime={currentDateTime} 
                onClose={onClose} 
                ordenOwner={ordenOwner}
                ordenOwnerId={ordenOwnerId}
            />

            {/* Inputs: Buscador y botones de acción lateral */}
            <PosInputs 
                // Estados
                clienteNombre={clienteNombre} setClienteNombre={setClienteNombre} 
                existingOrderId={existingOrderId} 
                inputCant={inputCant} setInputCant={setInputCant}
                inputSearch={inputSearch} handleSearchChange={handleSearchChange}
                showSuggestions={showSuggestions} setShowSuggestions={setShowSuggestions}
                filteredSuggestions={filteredSuggestions} selectProduct={selectProduct}
                inputPrecio={inputPrecio} handleAdd={handleAdd} searchRef={searchRef}
                
                // Acciones
                onPay={allItemsReady ? handlePayClick : null} // Oculta pagar si no está listo
                onPrint={handlePrintClick}
                onDiscount={handleDiscountClick}
                onExtra={handleExtraClick}
            />

            {/* Tabla: Lista de productos */}
            <PosTable 
                cart={cart} 
                handleAddNote={handleAddNote} 
                handleDeleteItem={handleDeleteItem} 
            />

            {/* Footer: Totales y botones inferiores */}
            <PosFooter 
                calculateSubtotal={calculateSubtotal} 
                calculateIGV={calculateIGV} 
                calculateTotal={calculateTotal}
                onClose={onClose} 
                existingOrderId={existingOrderId} 
                canPay={canPay && allItemsReady} 
                handlePayAndClose={handlePayAndCloseFooter} 
                handleSubmit={() => handleSubmit(false)} 
            />
            
        </div>
    </div>
  );
};