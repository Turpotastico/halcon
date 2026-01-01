import React from 'react';
import { X, Clock, User, Hash, ShieldAlert } from 'lucide-react';

export const PosHeader = ({ mesa, codComanda, userData, currentDateTime, onClose, ordenOwner, ordenOwnerId }) => {
  
  // LÓGICA HÍBRIDA:
  // Si hay un dueño de orden (ordenOwnerId) y NO soy yo (userData.id), muestro alerta.
  const isInvitado = ordenOwnerId && userData?.id && ordenOwnerId !== userData.id;

  return (
    <div className="bg-gray-900 text-white p-4 flex justify-between items-center shadow-md shrink-0">
        
        <div className="flex items-center gap-6">
            {/* MESA */}
            <div>
                <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">MESA</span>
                <span className="text-3xl font-black text-white leading-none">{mesa?.codigo || mesa?.id}</span>
            </div>

            {/* COMANDA */}
            <div>
                <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">COMANDA</span>
                <span className="text-xl font-bold text-red-500 font-mono">#{codComanda}</span>
            </div>

            {/* MOZO RESPONSABLE (DUEÑO) */}
            <div className="hidden md:block">
                <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">MOZO RESPONSABLE</span>
                <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-blue-300 uppercase truncate max-w-[150px]">
                        {ordenOwner || userData?.nombres || '...'}
                    </span>
                    {/* ALERTA VISUAL: SI NO ES MI MESA */}
                    {isInvitado && (
                        <div className="flex items-center gap-1 bg-yellow-500 text-gray-900 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                            <ShieldAlert size={12}/> ESTÁS EDITANDO
                        </div>
                    )}
                </div>
            </div>
        </div>

        <div className="flex items-center gap-4">
             {/* HORA */}
             <div className="text-right hidden sm:block">
                <span className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">FECHA Y HORA</span>
                <div className="flex items-center justify-end gap-1 text-sm font-mono text-gray-300">
                    <Clock size={14}/> {currentDateTime}
                </div>
            </div>

            {/* CERRAR */}
            <button 
                onClick={onClose}
                className="bg-gray-800 hover:bg-red-600 text-white p-2 rounded-full transition-colors shadow-lg border border-gray-700"
            >
                <X size={24} />
            </button>
        </div>
    </div>
  );
};