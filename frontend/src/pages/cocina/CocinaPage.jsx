import React from 'react';
import MonitorKDS from '../../components/MonitorKDS';

const CocinaPage = () => {
  // Lógica específica de Cocina: Todo lo que NO sea bebida
  const filtroCocina = (item) => {
    const categoria = item.producto_categoria?.toUpperCase() || '';
    const categoriasBarra = ['BEBIDA', 'BEBIDAS', 'COCTELES', 'TRAGOS', 'CERVEZAS', 'VINOS', 'VINO', 'REFRESCOS'];
    // Retorna TRUE si NO está en la lista de barra
    return !categoriasBarra.includes(categoria);
  };

  return (
    <MonitorKDS 
      title="Monitor de Cocina" 
      variant="cocina" 
      categoryFilter={filtroCocina} 
    />
  );
};

export default CocinaPage;