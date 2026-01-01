import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import Swal from 'sweetalert2';
import { useMesas } from './hooks/useMesas';
import { MesaCard } from './components/MesaCard';
import { PosModal } from './components/PosModal';
import { CreateMesaModal } from './components/CreateMesaModal';

const MesasPage = () => {
  const { mesas, productos, userData, loading, saveMesa, deleteMesa, refreshData } = useMesas();
  
  const [activeZone, setActiveZone] = useState('TODAS');
  const [isMesaModalOpen, setIsMesaModalOpen] = useState(false);
  const [selectedMesaForPos, setSelectedMesaForPos] = useState(null);
  const [editingMesa, setEditingMesa] = useState({ 
    id: null, codigo: '', capacidad: 4, estado: 'LIBRE', zona: 'INTERIOR' 
  });

  // --- DETERMINAR SI ES ADMIN ---
  // Verifica si userData tiene el campo is_superuser o is_staff
  const isAdmin = userData && (userData.rol === 1 || userData.rol === 6);

  const handleOpenCreate = () => {
    setEditingMesa({zona:'INTERIOR', estado:'LIBRE', codigo:'', capacidad:4});
    setIsMesaModalOpen(true);
  };

  const handleEditMesa = (mesa) => {
    setEditingMesa(mesa);
    setIsMesaModalOpen(true);
  };

  const handleSaveSubmit = async (e) => {
    e.preventDefault();
    const success = await saveMesa(editingMesa);
    if (success) setIsMesaModalOpen(false);
  };

  const filteredMesas = activeZone === 'TODAS' ? mesas : mesas.filter(m => m.zona === activeZone);

  if (loading) return <div className="p-10 text-center">Cargando salón...</div>;

  return (
    <div className="h-full flex flex-col p-4">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Salón & Mesas</h1>
          <p className="text-gray-500 text-sm">Gestiona el estado y toma pedidos</p>
        </div>
        
        {/* --- SOLO MOSTRAR BOTÓN SI ES ADMIN --- */}
        {isAdmin && (
            <button onClick={handleOpenCreate} className="bg-purple-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-purple-700">
            <Plus size={18} /> Mesa
            </button>
        )}
      </div>

      {/* FILTROS ZONA */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['TODAS','INTERIOR','TERRAZA','BARRA'].map(zona => (
          <button key={zona} onClick={() => setActiveZone(zona)} 
            className={`px-4 py-1 rounded-full text-sm font-bold border transition-all ${activeZone === zona ? 'bg-gray-800 text-white' : 'bg-white text-gray-500 border-gray-200'}`}>
            {zona}
          </button>
        ))}
      </div>

      {/* GRID MESAS */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {filteredMesas.map((mesa) => (
          <MesaCard 
            key={mesa.id} 
            mesa={mesa} 
            isAdmin={isAdmin} // <--- PASAMOS EL PERMISO AQUÍ
            onClick={(m) => setSelectedMesaForPos(m)}
            onEdit={handleEditMesa}
            onDelete={deleteMesa} 
          />
        ))}
      </div>

      {selectedMesaForPos && (
        <PosModal 
            mesa={selectedMesaForPos}
            userData={userData}
            productos={productos}
            onClose={() => setSelectedMesaForPos(null)}
            onOrderSuccess={() => { 
                setSelectedMesaForPos(null); 
                refreshData(); 
                Swal.fire({ icon: 'success', title: 'Comanda Enviada', showConfirmButton: false, timer: 1500 });
            }}
        />
      )}

      <CreateMesaModal 
        isOpen={isMesaModalOpen}
        onClose={() => setIsMesaModalOpen(false)}
        onSubmit={handleSaveSubmit}
        mesaData={editingMesa}
        setMesaData={setEditingMesa}
      />
    </div>
  );
};

export default MesasPage;