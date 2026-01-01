import React from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';

export const PosTable = ({ cart, handleAddNote, handleDeleteItem }) => {
  return (
    <div className="flex-1 overflow-auto bg-white p-4">
        <table className="w-full text-sm border-collapse">
            <thead className="bg-purple-700 text-white">
                <tr>
                    <th className="p-2 text-center rounded-tl-lg">Cant</th>
                    <th className="p-2 text-left">Descripcion</th>
                    <th className="p-2 text-right">Pr.Unid</th>
                    <th className="p-2 text-right">Pr.Total</th>
                    <th className="p-2 text-center">Orden</th>
                    <th className="p-2 text-center">Estado</th>
                    <th className="p-2 text-center">Comentario</th>
                    <th className="p-2 text-center rounded-tr-lg">...</th>
                </tr>
            </thead>
            <tbody>
                {cart.map((item, idx) => (
                    <tr key={idx} className={`border-b border-gray-100 ${!item.dbId ? 'bg-blue-50' : ''}`}>
                        <td className="p-3 text-center font-bold">{item.quantity}</td>
                        <td className="p-3 font-medium">
                            {item.nombre}
                            {item.nota && <div className="text-xs text-blue-600 italic mt-1 font-bold">Nota: {item.nota}</div>}
                        </td>
                        <td className="p-3 text-right">{item.precio.toFixed(2)}</td>
                        <td className="p-3 text-right font-bold">{(item.quantity * item.precio).toFixed(2)}</td>
                        
                        {/* ORDEN */}
                        <td className="p-3 text-center">{item.orden}</td>
                        
                        {/* ESTADO COLOREADO */}
                        <td className="p-3 text-center">
                            <span className={`px-2 py-1 rounded text-xs font-bold text-white shadow-sm
                                ${item.estado === 'LISTO' ? 'bg-green-500' : 'bg-amber-400'}
                            `}>
                                {item.estado}
                            </span>
                        </td>

                        {/* BOTÓN NOTA */}
                        <td className="p-3 text-center">
                            <button 
                                onClick={() => handleAddNote(idx)}
                                disabled={item.orden === 'SI'}
                                className={`p-1 rounded transition-colors ${
                                    item.orden === 'SI' 
                                    ? 'bg-gray-100 text-gray-300 cursor-not-allowed' 
                                    : item.nota ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-500 hover:bg-blue-200'
                                }`}
                            >
                                <MessageSquare size={16}/>
                            </button>
                        </td>

                        {/* BOTÓN ELIMINAR */}
                        <td className="p-3 text-center">
                            {item.orden !== 'SI' && (
                                <button onClick={() => handleDeleteItem(idx)} className="bg-pink-500 text-white p-1.5 rounded hover:bg-pink-600 shadow-sm">
                                    <Trash2 size={14}/>
                                </button>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
  );
};