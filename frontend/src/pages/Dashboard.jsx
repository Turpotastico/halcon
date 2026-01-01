import { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Globe } from 'lucide-react';

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const [userCount, setUserCount] = useState(0); // Para el contador real
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        // 1. Obtener datos del usuario actual ("Quién soy yo")
        const resMe = await axios.get('http://127.0.0.1:8000/api/me/', config);
        setUserData(resMe.data);

        // 2. Verificar si es ADMIN para cargar estadísticas
        const rol = resMe.data.rol_nombre?.toUpperCase();
        if (['ADMINISTRADOR', 'SUPERADMIN', 'SUPER USUARIO', 'SUPERADMINISTRADOR'].includes(rol)) {
          
          // Traemos la lista de usuarios para contarlos
          const resUsers = await axios.get('http://127.0.0.1:8000/api/usuarios/', config);
          setUserCount(resUsers.data.length);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error cargando dashboard:", error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Función para verificar si es admin (Reutilizable)
  const isAdmin = () => {
    if (!userData || !userData.rol_nombre) return false;
    const rol = userData.rol_nombre.toUpperCase();
    return ['ADMINISTRADOR', 'SUPERADMIN', 'SUPER USUARIO', 'SUPERADMINISTRADOR'].includes(rol);
  };

  if (loading) return <div className="p-8 text-gray-500">Cargando panel...</div>;

  return (
    <div className="space-y-6">
      
      {/* --- ENCABEZADO TIPO PANEL (Como la imagen) --- */}
      <div className="bg-white p-4 rounded-t-xl border-b border-gray-200 shadow-sm flex justify-between items-center">
        <div>
          <span className="text-gray-400 text-sm italic mr-1">PANEL</span>
          <span className="text-gray-700 font-bold text-sm uppercase">DE BIENVENIDA</span>
        </div>
        
        {/* Puntos decorativos (Cyan y Amarillo) */}
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-teal-400"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
        </div>
      </div>

      {/* --- CONTENIDO CONDICIONAL --- */}
      {isAdmin() ? (
        // VISTA DE ADMIN: Tarjetas de estadísticas
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* TARJETA 1: USUARIOS (Morada) */}
          <div className="bg-[#9c88bb] rounded-lg p-6 relative overflow-hidden shadow-md text-white h-32 flex flex-col justify-center">
            <h3 className="text-4xl font-bold z-10">{userCount}</h3>
            <p className="text-sm opacity-90 z-10">Usuarios registrados</p>
            
            {/* Icono de fondo */}
            <Users size={90} className="absolute -right-4 -bottom-4 opacity-20" />
          </div>

          {/* TARJETA 2: CLIENTES (Azul) */}
          <div className="bg-[#64b5f6] rounded-lg p-6 relative overflow-hidden shadow-md text-white h-32 flex flex-col justify-center">
            <h3 className="text-4xl font-bold z-10">+40</h3> {/* Dato simulado por ahora */}
            <p className="text-sm opacity-90 z-10">Clientes</p>
            
            {/* Icono de fondo */}
            <Globe size={90} className="absolute -right-4 -bottom-4 opacity-20" />
          </div>

        </div>
      ) : (
        // VISTA DE EMPLEADO (Mesero/Cajero): Solo saludo
        <div className="bg-white p-8 rounded-b-xl shadow-sm text-center">
          <h2 className="text-2xl text-gray-700 font-light">
            Hola, <span className="font-bold text-purple-600">{userData?.nombres}</span>
          </h2>
          <p className="text-gray-400 mt-2">Bienvenido al sistema Halcón. Selecciona una opción del menú.</p>
        </div>
      )}

    </div>
  );
};

export default Dashboard;