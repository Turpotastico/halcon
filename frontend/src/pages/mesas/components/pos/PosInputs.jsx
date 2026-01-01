import React from 'react';
import { User, Plus, DollarSign, Printer, ChevronsDown, ShoppingCart } from 'lucide-react';

export const PosInputs = ({ 
    clienteNombre, setClienteNombre, existingOrderId, 
    inputCant, setInputCant, 
    inputSearch, handleSearchChange, 
    showSuggestions, setShowSuggestions, filteredSuggestions, selectProduct,
    inputPrecio, handleAdd, searchRef,
    // Funciones de acción
    onPay, onPrint, onDiscount, onExtra
}) => {
  return (
    <div className="p-4 bg-white border-b border-gray-200">
         <div className="flex gap-3">
            
            {/* --- BLOQUE IZQUIERDO: INPUTS --- */}
            <div className="flex-1 flex flex-col gap-3">
                {/* Fila 1: Cliente */}
                <div className="relative w-full">
                    <User className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input 
                        type="text" placeholder="Cliente" 
                        className="w-full pl-10 pr-10 py-2 bg-gray-50 border rounded text-sm outline-none focus:border-blue-500"
                        value={clienteNombre} 
                        onChange={e => setClienteNombre(e.target.value)} 
                        disabled={!!existingOrderId} 
                    />
                    <button className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-blue-500"><Plus size={18}/></button>
                </div>

                {/* Fila 2: Cantidad, Buscador, Precio, Botón Más */}
                <div className="flex gap-2 items-end">
                    <div className="w-20">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Cant.:*</label>
                        <input 
                            type="number" min="1" 
                            className="w-full p-2 border rounded text-center outline-none focus:border-blue-500"
                            value={inputCant} 
                            onChange={e => setInputCant(e.target.value)} 
                            onBlur={() => (!inputCant || inputCant < 1) && setInputCant(1)}
                        />
                    </div>
                    
                    <div className="flex-1 relative" ref={searchRef}>
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Descripcion productos:*</label>
                        <input 
                            type="text" 
                            className="w-full p-2 border rounded uppercase outline-none focus:border-blue-500 placeholder:normal-case" 
                            placeholder="BUSCAR EN CARTA..."
                            value={inputSearch} 
                            onChange={handleSearchChange} 
                            onFocus={() => setShowSuggestions(true)}
                        />
                        {showSuggestions && inputSearch && (
                            <ul className="absolute z-50 w-full bg-white border shadow-xl max-h-60 overflow-y-auto mt-1 rounded-b-lg">
                                {filteredSuggestions.map(p => (
                                    <li key={p.id} onClick={() => selectProduct(p)} className="p-3 hover:bg-blue-50 cursor-pointer flex justify-between border-b group">
                                        <span className="font-medium">{p.nombre}</span>
                                        <span className="text-blue-600 font-bold">S/ {p.precio}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                    
                    <div className="w-24">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Precio Unid.*</label>
                        <input value={inputPrecio} readOnly className="w-full p-2 bg-gray-100 border rounded text-right text-gray-500"/>
                    </div>
                    
                    <button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold h-[42px] flex items-center gap-1 shadow-md transition-colors">
                        <Plus size={16}/> Más
                    </button>
                </div>
            </div>

            {/* --- BLOQUE DERECHO: BOTONES VERTICALES (Estilo Imagen) --- */}
            <div className="flex flex-col gap-2 w-12 shrink-0 pt-5">
                
                {/* 1. PAGAR (Verde Turquesa) - Solo visible si onPay existe (todo listo) */}
                {onPay && (
                    <button 
                        onClick={onPay}
                        className="h-10 w-full bg-[#1abc9c] hover:bg-[#16a085] text-white rounded shadow-md flex items-center justify-center transition-transform active:scale-95 animate-in zoom-in"
                        title="Pagar"
                    >
                        <DollarSign size={20} />
                    </button>
                )}

                {/* 2. IMPRIMIR (Morado) */}
                <button 
                    onClick={onPrint}
                    className="h-10 w-full bg-[#9b59b6] hover:bg-[#8e44ad] text-white rounded shadow-md flex items-center justify-center transition-transform active:scale-95"
                    title="Imprimir"
                >
                    <Printer size={20} />
                </button>

                {/* 3. DESCUENTO (Azul) */}
                <button 
                    onClick={onDiscount}
                    className="h-10 w-full bg-[#3498db] hover:bg-[#2980b9] text-white rounded shadow-md flex items-center justify-center transition-transform active:scale-95"
                    title="Descuento"
                >
                    <ChevronsDown size={20} />
                </button>

                {/* 4. EXTRAS (Amarillo) */}
                <button 
                    onClick={onExtra}
                    className="h-10 w-full bg-[#f1c40f] hover:bg-[#f39c12] text-gray-800 rounded shadow-md flex items-center justify-center transition-transform active:scale-95"
                    title="Agregar extra"
                >
                    <ShoppingCart size={20} />
                </button>
            </div>
         </div>
    </div>
  );
};