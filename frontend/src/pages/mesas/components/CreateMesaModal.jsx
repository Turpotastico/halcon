import React from 'react';
import { X } from 'lucide-react';

export const CreateMesaModal = ({ isOpen, onClose, onSubmit, mesaData, setMesaData }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in duration-200">
        
        <div className="bg-purple-600 p-4 text-white font-bold flex justify-between items-center">
          <h3>{mesaData.id ? 'Editar Mesa' : 'Nueva Mesa'}</h3>
          <button onClick={onClose} className="hover:text-purple-200"><X size={20}/></button>
        </div>
        
        <form onSubmit={onSubmit} className="p-4 space-y-4">
          <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Código</label>
              <input 
                type="text" 
                placeholder="Ej: T-01" 
                className="w-full border p-2 rounded focus:ring-2 focus:ring-purple-500 outline-none" 
                value={mesaData.codigo} 
                onChange={e => setMesaData({...mesaData, codigo: e.target.value})} 
                required 
              />
          </div>
          
          <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Capacidad</label>
              <input 
                type="number" 
                placeholder="Ej: 4" 
                className="w-full border p-2 rounded focus:ring-2 focus:ring-purple-500 outline-none" 
                value={mesaData.capacidad} 
                onChange={e => setMesaData({...mesaData, capacidad: e.target.value})} 
                required 
              />
          </div>
          
          <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Zona</label>
              <select 
                className="w-full border p-2 rounded focus:ring-2 focus:ring-purple-500 outline-none bg-white" 
                value={mesaData.zona} 
                onChange={e => setMesaData({...mesaData, zona: e.target.value})}
              >
                <option value="INTERIOR">Interior</option>
                <option value="TERRAZA">Terraza</option>
                <option value="BARRA">Barra</option>
              </select>
          </div>
          
          <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded font-bold shadow transition-colors">
            Guardar
          </button>
        </form>
      </div>
    </div>
  );
};