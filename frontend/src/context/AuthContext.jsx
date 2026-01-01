import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Función para obtener datos del usuario usando el token
  const fetchUser = async (token) => {
    try {
      const response = await axios.get('http://127.0.0.1:8000/api/me/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error("Error de sesión", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  // --- LOGIN CON EMAIL ---
  const login = async (email, password) => {
    try {
      // Enviamos la clave 'email' tal como tu backend lo espera
      const res = await axios.post('http://127.0.0.1:8000/api/token/', { 
        email: email, 
        password: password 
      });
      
      const { access, refresh } = res.data;
      
      localStorage.setItem('access_token', access);
      if (refresh) localStorage.setItem('refresh_token', refresh);
      
      await fetchUser(access); // Cargar datos del usuario inmediatamente
      
      return true;
    } catch (error) {
      console.error("Login fallido", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);