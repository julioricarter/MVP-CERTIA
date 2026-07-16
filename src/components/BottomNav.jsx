import { NavLink } from 'react-router-dom';
import { Search, ClipboardList, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const { logout } = useAuth();

  const navItems = [
    { to: '/', label: 'Buscar', Icon: Search, exact: true },
    { to: '/solicitudes', label: 'Mis servicios', Icon: ClipboardList },
  ];

  return (
    <nav className="w-full bg-white border-t border-gray-100 z-50 flex-shrink-0">
      <div className="flex items-center justify-around px-4 pt-2 pb-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 8px)' }}>
        {navItems.map(({ to, label, Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl transition-colors ${
                isActive
                  ? 'text-navy-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-colors ${isActive ? 'bg-navy-50' : ''}`}>
                  <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[11px] font-medium ${isActive ? 'font-semibold' : ''}`}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}

        <button
          onClick={logout}
          className="flex flex-col items-center gap-1 px-5 py-1.5 rounded-xl text-gray-400 hover:text-red-500 transition-colors"
        >
          <div className="p-1.5">
            <LogOut size={22} strokeWidth={2} />
          </div>
          <span className="text-[11px] font-medium">Salir</span>
        </button>
      </div>
    </nav>
  );
}
