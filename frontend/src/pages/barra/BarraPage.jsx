import React from 'react';
import MonitorKDS from '../../components/MonitorKDS';

const BarraPage = () => {
  // Lógica específica de Barra: Solo lo que SEA bebida
  const filtroBarra = (item) => {
    const categoria = item.producto_categoria?.toUpperCase() || '';
    const categoriasBarra = ['BEBIDA', 'BEBIDAS', 'COCTELES', 'TRAGOS', 'CERVEZAS', 'VINOS', 'VINO', 'REFRESCOS'];
    // Retorna TRUE si SÍ está en la lista
    return categoriasBarra.includes(categoria);
  };

  return (
    <MonitorKDS 
      title="Monitor de Barra" 
      variant="barra" 
      categoryFilter={filtroBarra} 
    />
  );
};

export default BarraPage;