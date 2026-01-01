import React from 'react';
import { Armchair, Edit, Trash2 } from 'lucide-react';

// Recibimos la prop isAdmin
export const MesaCard = ({ mesa, onClick, onEdit, onDelete, isAdmin }) => {
  
  const getStatusColor = (estado) => {
    switch(estado) {
      case 'LIBRE': 
        return 'bg-green-100 border-green-300 text-green-700 hover:bg-green-200';
      case 'OCUPADA': 
        // Cambiado de rojo a amarillo (yellow)
        return 'bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200';
      default: 
        return 'bg-gray-100 border-gray-300 text-gray-700';
    }
  };

  return (
    <div 
      onClick={() => onClick(mesa)} 
      className={`relative p-4 rounded-2xl border-2 shadow-sm flex flex-col items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-105 ${getStatusColor(mesa.estado)}`}
    >
      {/* --- SOLO MOSTRAR BOTONES SI ES ADMIN --- */}
      {isAdmin && (
          <div className="absolute top-2 right-2 flex gap-1 z-10" onClick={e => e.stopPropagation()}>
             <button 
                onClick={(e) => { e.stopPropagation(); onEdit(mesa); }} 
                className="p-1 bg-white/80 rounded-full hover:bg-white text-blue-600 shadow-sm"
             >
                <Edit size={14}/>
             </button>
             <button 
                onClick={(e) => { e.stopPropagation(); onDelete(mesa.id); }} 
                className="p-1 bg-white/80 rounded-full hover:bg-white text-red-600 shadow-sm"
             >
                <Trash2 size={14}/>
             </button>
          </div>
      )}
      
      <Armchair size={32} />
      <h3 className="font-bold text-xl">{mesa.codigo}</h3>
      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-white/40 rounded-lg shadow-sm">
        {mesa.estado}
      </span>
    </div>
  );
};