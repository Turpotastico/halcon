import React from 'react';
import { DollarSign } from 'lucide-react';

export const PosFooter = ({ 
    calculateSubtotal, calculateIGV, calculateTotal, 
    onClose, existingOrderId, canPay, handlePayAndClose, handleSubmit 
}) => {
    
  const total = calculateTotal();

  return (
    <div className="bg-white p-4 border-t border-gray-200">
        <div className="flex justify-between items-end mb-4 px-4">
            <div className="flex gap-8 text-gray-600 font-bold">
               <div>SUBTOTAL S/. <span className="bg-blue-500 text-white px-2 py-0.5 rounded ml-1">{calculateSubtotal(total).toFixed(2)}</span></div>
               <div>IGV (18%): <span className="bg-blue-500 text-white px-2 py-0.5 rounded ml-1">{calculateIGV(total).toFixed(2)}</span></div>
            </div>
            <div className="text-xl font-bold text-gray-700">
                TOTAL S/. <span className="bg-blue-500 text-white px-3 py-1 rounded ml-2">{total.toFixed(2)}</span>
            </div>
        </div>
        
        <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white font-bold rounded shadow uppercase">
                Cerrar
            </button>
            
            {/* BOTÓN COBRAR (SOLO PARA CAJA, ADMIN, SUPERADMIN) */}
            {existingOrderId && canPay && (
                <button 
                    onClick={handlePayAndClose} 
                    className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded shadow uppercase flex items-center gap-2 animate-in zoom-in"
                >
                    <DollarSign size={20}/> Cobrar
                </button>
            )}

            <button onClick={handleSubmit} className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded shadow uppercase">
                {existingOrderId ? 'Actualizar Pedido' : 'Enviar Comanda'}
            </button>
        </div>
    </div>
  );
};