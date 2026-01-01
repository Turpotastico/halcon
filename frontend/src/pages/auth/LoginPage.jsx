import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext'; 
import { Delete } from 'lucide-react'; 

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); 
  const [localError, setLocalError] = useState('');
  
  const { login } = useAuth(); // Usamos la función del contexto
  const navigate = useNavigate();

  // --- LÓGICA DEL TECLADO VISUAL ---
  const keypadNumbers = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'Clear'];

  const handleKeypadClick = (value) => {
    if (value === 'Clear') {
      setPassword(''); 
    } else {
      setPassword(prev => prev + value); 
    }
  };

  const handlePhysicalInput = (e) => {
    const val = e.target.value;
    // Si quieres permitir solo números:
    if (!isNaN(val)) { 
      setPassword(val);
    }
  };

  // --- ENVIAR FORMULARIO ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    
    try {
      // Llamamos al login pasando (email, password)
      await login(email, password);
      
      // Si pasa, redirigimos
      navigate('/dashboard', { replace: true });
      
    } catch (err) {
      // Si falla (401/400), mostramos error
      setLocalError('Credenciales incorrectas o error de servidor.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-200 to-gray-400 p-4">
      
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-300">
        
        {/* HEADER */}
        <div className="bg-gray-900 p-6 flex justify-center shadow-md">
          <h1 className="text-white text-2xl font-bold tracking-widest">
            HALCON <span className="text-blue-400">POS</span>
          </h1>
        </div>

        <div className="p-8">
          {/* MENSAJE ERROR */}
          {localError && (
            <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm text-center border border-red-200 font-bold animate-pulse">
              {localError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            
            {/* INPUT EMAIL */}
            <div className="mb-5">
              <label className="block text-gray-600 text-xs font-bold uppercase tracking-wider mb-2">
                Correo electrónico
              </label>
              <input
                type="email"
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-gray-700 font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                required
              />
            </div>

            {/* INPUT PASSWORD (PIN) */}
            <div className="mb-6">
              <label className="block text-gray-600 text-xs font-bold uppercase tracking-wider mb-2">
                Contraseña / PIN
              </label>
              <input
                type="password"
                className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-purple-500 focus:ring-4 focus:ring-purple-100 outline-none transition-all text-center tracking-[0.5em] text-2xl font-bold text-gray-800"
                placeholder="••••"
                value={password}
                onChange={handlePhysicalInput}
                inputMode="numeric"
              />
            </div>

            {/* TECLADO VISUAL */}
            <div className="grid grid-cols-3 gap-3 mb-6 select-none">
              {keypadNumbers.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleKeypadClick(num)}
                  className={`
                    py-4 rounded-xl text-xl font-bold shadow-sm transition-transform active:scale-95 border-b-4
                    ${num === 'Clear' 
                        ? 'col-span-2 bg-red-100 text-red-600 border-red-200 hover:bg-red-200 flex items-center justify-center gap-2' 
                        : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  {num === 'Clear' ? <><Delete size={20}/> BORRAR</> : num}
                </button>
              ))}
            </div>

            <button 
                type="submit" 
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-200 transition-all active:scale-95 uppercase tracking-wide text-lg"
            >
              INICIAR SESIÓN
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;