import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: 'D' },
  { path: '/customers', label: 'Customers', icon: 'C' },
  { path: '/products', label: 'Products', icon: 'P' },
  { path: '/sales', label: 'Sales', icon: 'S' },
  { path: '/reports', label: 'Reports', icon: 'R' },
];

export default function Layout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white transition-transform duration-300 ease-in-out flex flex-col border-r border-gray-700`}>
        <div className="p-5 border-b border-gray-700">
          <h1 className="text-xl font-bold tracking-wide"><span className="text-orange-500">SalesPro</span><span className="text-gray-300"> SRMS</span></h1>
          <p className="text-xs text-gray-400 mt-1">Sales Record Management System</p>
        </div>
        <nav className="mt-4 flex-1 px-2">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `mb-1 flex items-center rounded-lg px-3 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-orange-600 text-white border border-orange-400' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`}>
              <span className="mr-3 flex h-7 w-7 items-center justify-center rounded-lg border border-gray-700 text-xs font-bold text-orange-400">{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold text-sm">{user?.username?.charAt(0).toUpperCase() || 'U'}</div>
              <div className="ml-2"><p className="text-sm font-medium text-white">{user?.username}</p></div>
            </div>
            <button onClick={handleLogout} className="text-orange-400 hover:text-orange-300" title="Logout">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </div>
      {sidebarOpen && <div className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-4 py-3">
            <button className="lg:hidden text-gray-600" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} /></svg>
            </button>
            <div className="text-sm text-gray-500">Welcome, {user?.username}</div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50"><Outlet /></main>
      </div>
    </div>
  );
}
