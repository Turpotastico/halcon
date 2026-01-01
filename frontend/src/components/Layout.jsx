import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, ChevronLeft, ChevronDown, ChevronRight, X,
  LayoutDashboard, Users, Settings, LogOut, Shield,
  Armchair, UtensilsCrossed, FileText, Beer, Trash2, 
  LayoutGrid, Wallet // <--- 1. Importamos el icono Wallet
} from 'lucide-react';

const Layout = () => {
  // --- ESTADOS ---
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  
  const { user: userData, logout } = useAuth();
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  // --- ESTRUCTURA DEL MENÚ ---
  const menuStructure = [
    {
      category: "PRINCIPAL",
      items: [
        { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' }
      ]
    },
    {
      category: "OPERACIONES",
      // Visible para todos los operativos (Mozos incluidos)
      allowedRoles: ['ADMINISTRADOR', 'SUPERADMIN', 'MOZO', 'CAJA', 'SUPER USUARIO', 'SUPERADMINISTRADOR'],
      items: [
        { name: 'Mesas', icon: <Armchair size={20} />, path: '/mesas' },
      ]
    },
    {
      category: "PEDIDOS",
      // Producción y Gestión
      allowedRoles: ['ADMINISTRADOR', 'SUPERADMIN', 'COCINA', 'BAR', 'MOZO', 'CAJA', 'SUPER USUARIO', 'SUPERADMINISTRADOR'],
      items: [
        { 
          name: 'Áreas de Producción', 
          icon: <LayoutGrid size={20} />, 
          submenu: [
            { name: 'Cocina (KDS)', path: '/cocina', icon: <UtensilsCrossed size={18} /> },
            { name: 'Barra', path: '/barra', icon: <Beer size={18} /> },
            { name: 'Eliminados', path: '/eliminados', icon: <Trash2 size={18} /> }
          ]
        }
      ]
    },
    // --- 2. NUEVA SECCIÓN DE CAJA (Solo Caja y Admins) ---
    {
      category: "FACTURACIÓN",
      allowedRoles: ['ADMINISTRADOR', 'SUPERADMIN', 'CAJA', 'CAJERO', 'SUPER USUARIO', 'SUPERADMINISTRADOR'], 
      items: [
        { name: 'Caja General', icon: <Wallet size={20} />, path: '/caja' }
      ]
    },
    // -----------------------------------------------------
    {
      category: "GESTIÓN",
      // Visible para Admins y Cajeros (Para editar Carta)
      allowedRoles: ['ADMINISTRADOR', 'SUPERADMIN', 'CAJERO', 'SUPER USUARIO', 'SUPERADMINISTRADOR'], 
      items: [
        { name: 'Carta', icon: <FileText size={20} />, path: '/carta' }
      ]
    },
    {
      category: "CONFIGURACIONES",
      // Solo para Admins
      allowedRoles: ['ADMINISTRADOR', 'SUPERADMIN', 'SUPER USUARIO', 'SUPERADMINISTRADOR'], 
      items: [
        { 
          name: 'Administración', 
          icon: <Settings size={20} />, 
          submenu: [
            { name: 'Usuarios', path: '/usuarios', icon: <Users size={18} /> },
            { name: 'Roles', path: '/roles', icon: <Shield size={18} /> }
          ]
        }
      ]
    }
  ];

  // Verificador de Permisos
  const hasPermission = (allowedRoles) => {
    if (!allowedRoles) return true;
    if (!userData || !userData.rol_nombre) return false;
    
    const userRole = userData.rol_nombre.toUpperCase();
    const allowed = allowedRoles.map(r => r.toUpperCase());
    return allowed.includes(userRole);
  };

  const toggleSubmenu = (name) => {
    if (!isDesktopSidebarOpen && window.innerWidth >= 768) setIsDesktopSidebarOpen(true);
    setOpenSubmenu(openSubmenu === name ? null : name);
  };

  const getInitials = (n, a) => `${n?.charAt(0) || ''}${a?.charAt(0) || ''}`.toUpperCase();

  const sidebarClasses = `
    fixed md:static inset-y-0 left-0 z-40 bg-gray-900 text-white transition-all duration-300 ease-in-out shadow-xl
    ${isMobileMenuOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0'} 
    ${isDesktopSidebarOpen ? 'md:w-72' : 'md:w-20'}
  `;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      
      {/* Backdrop Móvil */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={sidebarClasses}>
        
        <button 
          onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)} 
          className="hidden md:flex absolute -right-3 top-6 bg-purple-600 text-white p-1 rounded-full z-50 shadow-lg hover:bg-purple-700"
        >
          {isDesktopSidebarOpen ? <ChevronLeft size={16} /> : <Menu size={16} />}
        </button>

        <button 
          onClick={() => setIsMobileMenuOpen(false)} 
          className="md:hidden absolute right-4 top-4 text-gray-400 hover:text-white"
        >
          <X size={24} />
        </button>

        {/* Logo Header */}
        <div className="h-16 flex items-center justify-center border-b border-gray-800 font-bold tracking-widest text-xl">
          {(isDesktopSidebarOpen || isMobileMenuOpen) ? 
            <span>HALCON <span className="text-blue-400">›</span></span> : 
            <span className="text-blue-400">H</span>
          }
        </div>

        {/* Perfil Usuario */}
        <div className={`border-b border-gray-700 bg-gray-800/50 ${(isDesktopSidebarOpen || isMobileMenuOpen) ? 'p-6' : 'p-2 py-4'} flex flex-col items-center transition-all`}>
          <div className="w-12 h-12 rounded-full bg-white text-purple-700 flex items-center justify-center font-bold text-lg mb-2 shadow-md">
            {userData ? getInitials(userData.nombres, userData.apellidos) : '...'}
          </div>
          {(isDesktopSidebarOpen || isMobileMenuOpen) && (
             <div className="text-center overflow-hidden w-full">
               <h3 className="font-bold text-sm uppercase truncate">{userData?.nombres}</h3>
               <p className="text-xs text-gray-400 uppercase truncate">{userData?.rol_nombre}</p>
             </div>
          )}
        </div>

        {/* Menú de Navegación */}
        <nav className="flex-1 overflow-y-auto mt-4 px-2 scrollbar-thin scrollbar-thumb-gray-700">
          {menuStructure.map((section, idx) => {
            if (!hasPermission(section.allowedRoles)) return null;

            return (
              <div key={idx} className="mb-4">
                {(isDesktopSidebarOpen || isMobileMenuOpen) && (
                  <div className="px-4 text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    {section.category}
                  </div>
                )}
                <ul>
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="mb-1">
                      {item.submenu ? (
                        <div>
                          <button 
                            onClick={() => toggleSubmenu(item.name)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors ${openSubmenu === item.name ? 'bg-gray-800 text-white' : 'text-gray-400'}`}
                          >
                            <div className="flex items-center gap-3">
                              {item.icon}
                              {(isDesktopSidebarOpen || isMobileMenuOpen) && <span className="text-sm">{item.name}</span>}
                            </div>
                            {(isDesktopSidebarOpen || isMobileMenuOpen) && (
                              openSubmenu === item.name ? <ChevronDown size={16} /> : <ChevronRight size={16} />
                            )}
                          </button>
                          
                          {(isDesktopSidebarOpen || isMobileMenuOpen) && openSubmenu === item.name && (
                            <ul className="pl-10 mt-1 space-y-1 bg-gray-900/50 rounded-lg py-1">
                              {item.submenu.map((sub, subIdx) => (
                                <li key={subIdx}>
                                  <button
                                    onClick={() => navigate(sub.path)}
                                    className={`flex items-center gap-2 w-full px-4 py-2 text-sm rounded-lg hover:text-white transition-colors ${location.pathname === sub.path ? 'text-purple-400 font-bold' : 'text-gray-500'}`}
                                  >
                                    {sub.icon} {sub.name}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ) : (
                        <button 
                          onClick={() => navigate(item.path)}
                          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors ${location.pathname === item.path ? 'bg-purple-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                        >
                           {item.icon}
                           {(isDesktopSidebarOpen || isMobileMenuOpen) && <span className="text-sm">{item.name}</span>}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer Logout */}
        <div className="p-4 border-t border-gray-800">
           <button onClick={logout} className="flex items-center gap-3 text-red-400 hover:text-red-300 w-full justify-center hover:bg-gray-800 p-2 rounded transition-colors">
             <LogOut size={20} />
             {(isDesktopSidebarOpen || isMobileMenuOpen) && <span className="font-bold">Salir</span>}
           </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-4 md:hidden z-20">
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-gray-700">
            <Menu size={24} />
          </button>
          <span className="font-bold text-lg text-gray-800">HALCON</span>
          <div className="w-6"></div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;