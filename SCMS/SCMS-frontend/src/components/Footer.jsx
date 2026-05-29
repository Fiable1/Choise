import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Truck, Github, Twitter, Linkedin, Mail, Heart } from 'lucide-react';

const Footer = () => {
  const { dark, toggleTheme } = useTheme();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-dark-700 border-t border-gray-100 dark:border-dark-600 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-gray-900 dark:text-white">SCMS</span>
                <span className="text-xs text-primary-500 font-bold block -mt-1">SupplyNet Ltd</span>
              </div>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-sm">
              Your trusted Supply Chain Management System. Streamlining procurement, 
              shipments, and deliveries for SupplyNet Ltd in Musanze District, Rwanda.
            </p>
            <div className="flex items-center space-x-3 mt-4">
              <a href="#" className="p-2 bg-gray-100 dark:bg-dark-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary-500 hover:text-white transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-gray-100 dark:bg-dark-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary-500 hover:text-white transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-gray-100 dark:bg-dark-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary-500 hover:text-white transition-all">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-gray-100 dark:bg-dark-600 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-primary-500 hover:text-white transition-all">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { to: '/', label: 'Dashboard' },
                { to: '/suppliers', label: 'Suppliers' },
                { to: '/shipments', label: 'Shipments' },
                { to: '/deliveries', label: 'Deliveries' },
                { to: '/reports', label: 'Reports' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Theme</h3>
            <button
              onClick={toggleTheme}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-dark-600 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-500 transition-all"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <div className="mt-4 p-4 bg-gradient-to-br from-primary-500/10 to-primary-600/10 rounded-xl border border-primary-200 dark:border-primary-800">
              <p className="text-xs text-primary-600 dark:text-primary-400 font-medium">
                Musanze District, Northern Province, Rwanda
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-dark-600 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm text-gray-400 dark:text-gray-500 flex items-center">
            &copy; {year} SupplyNet Ltd. Made with <Heart className="w-3.5 h-3.5 text-primary-500 mx-1 animate-pulse" /> in Rwanda
          </p>
          <div className="flex items-center space-x-1 mt-2 md:mt-0">
            <span className="text-lg animate-bounce-slow cursor-default">🍊</span>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Sweet Supply Chain</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
