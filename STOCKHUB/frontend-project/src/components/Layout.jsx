import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/products', label: 'Products', icon: '📦' },
  { path: '/warehouses', label: 'Warehouses', icon: '🏭' },
  { path: '/transactions', label: 'Transactions', icon: '🔄' },
  { path: '/reports', label: 'Reports', icon: '📈' },
];

export default function Layout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-white">
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-64 bg-black text-white transition-transform duration-300 ease-in-out flex flex-col border-r-2 border-black`}>
        <div className="p-7 border-b-2 border-gray-800">
          <h1 className="text-3xl font-black text-white tracking-tight">
            StockHub
          </h1>
          <p className="text-xs text-gray-400 mt-2 font-medium uppercase tracking-wider">Stock Management</p>
        </div>
        <nav className="mt-8 flex-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-6 py-4 text-sm transition-all font-medium border-l-4 ${
                  isActive
                    ? 'bg-white text-black border-l-4 border-white'
                    : 'text-gray-300 hover:bg-gray-900 hover:text-white border-l-4 border-transparent'
                }`
              }
            >
              <span className="mr-4 text-xl">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-6 border-t-2 border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white text-black flex items-center justify-center font-bold text-sm flex-shrink-0 border-2 border-white">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="ml-3 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.username}</p>
                <p className="text-xs text-gray-400 capitalize font-medium">{user?.role || 'user'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-300 hover:text-white transition-colors ml-2 flex-shrink-0 hover:bg-gray-800 p-2 rounded-lg"
              title="Logout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b-2 border-black">
          <div className="flex items-center justify-between px-6 py-4">
            <button className="lg:hidden text-black focus:outline-none hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
              </svg>
            </button>
            <div className="text-sm text-gray-700 font-medium">Welcome, <span className="font-bold text-black">{user?.username}</span></div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
