import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

export const useMesas = () => {
  const [mesas, setMesas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Función para cargar datos (Memoizada con useCallback para poder reusarla)
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      const config = { headers: { Authorization: `Bearer ${token}` }};
      
      const [resMesas, resProds, resMe] = await Promise.all([
        axios.get('http://127.0.0.1:8000/api/mesas/', config),
        axios.get('http://127.0.0.1:8000/api/productos/', config),
        axios.get('http://127.0.0.1:8000/api/me/', config)
      ]);
      
      setMesas(resMesas.data);
      setProductos(resProds.data);
      setUserData(resMe.data);
    } catch (error) {
      console.error("Error cargando datos", error);
      Swal.fire('Error', 'No se pudieron cargar los datos', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al inicio
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Lógica para Guardar (Crear o Editar)
  const saveMesa = async (mesaData) => {
    const token = localStorage.getItem('access_token');
    const config = { headers: { Authorization: `Bearer ${token}` }};
    try {
        if (mesaData.id) {
            await axios.patch(`http://127.0.0.1:8000/api/mesas/${mesaData.id}/`, mesaData, config);
        } else {
            await axios.post('http://127.0.0.1:8000/api/mesas/', mesaData, config);
        }
        
        await fetchData(); // Recargar datos
        Swal.fire({ icon: 'success', title: 'Guardado', timer: 1000, showConfirmButton: false });
        return true; // Retorna true si todo salió bien
    } catch (e) { 
        Swal.fire('Error', 'Verifica los datos', 'error');
        return false;
    }
  };

  // Lógica para Borrar
  const deleteMesa = async (id) => {
    const res = await Swal.fire({ title: '¿Borrar mesa?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#d33' });
    if (res.isConfirmed) {
      try {
          const token = localStorage.getItem('access_token');
          await axios.delete(`http://127.0.0.1:8000/api/mesas/${id}/`, { headers: { Authorization: `Bearer ${token}` }});
          await fetchData();
          Swal.fire('Eliminado', '', 'success');
      } catch (error) {
          Swal.fire('Error', 'No se pudo eliminar', 'error');
      }
    }
  };

  return {
    mesas,
    productos,
    userData,
    loading,
    refreshData: fetchData, // Exponemos la función por si queremos recargar manualmente
    saveMesa,
    deleteMesa
  };
};