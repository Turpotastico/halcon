import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  // 1. Mientras carga, mostramos un spinner o nada
  if (loading) return <div className="p-10 text-center">Verificando permisos...</div>;

  // 2. Si no hay usuario, mandar al Login
  if (!user) return <Navigate to="/login" replace />;

  // 3. Si hay roles requeridos y el usuario NO tiene uno de ellos
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user.rol_nombre?.toUpperCase(); // Asegúrate que tu backend manda 'rol_nombre'
    const hasPermission = allowedRoles.map(r => r.toUpperCase()).includes(userRole);

    if (!hasPermission) {
      // Si no tiene permiso, lo mandamos al dashboard o a una pagina 403
      return <Navigate to="/dashboard" replace />;
    }
  }

  // 4. Si todo está bien, mostrar la página
  return children;
};

export default ProtectedRoute;