import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { validators } from '../utils/validators';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    newErrors.username = validators.required(username, 'Username');
    newErrors.password = validators.required(password, 'Password');
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold text-black tracking-tight">
            StockHub
          </h1>
          <p className="text-gray-700 mt-3 font-medium text-base">Stock Management System</p>
        </div>
        <div className="border-2 border-black rounded-xl shadow-xl p-8 bg-white">
          <h2 className="text-2xl font-bold text-black mb-7 text-center tracking-tight">Sign In</h2>
          {apiError && (
            <div className="bg-white border-2 border-black text-black px-4 py-3 rounded-lg mb-5 text-sm font-medium">
              ⚠️ {apiError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-black mb-2 uppercase tracking-wide">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-colors font-medium ${errors.username ? 'border-black bg-white' : 'border-black bg-white'}`}
                placeholder="Enter username"
              />
              {errors.username && <p className="mt-2 text-sm text-black font-semibold">✕ {errors.username}</p>}
            </div>
            <div>
              <label className="block text-sm font-bold text-black mb-2 uppercase tracking-wide">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-colors font-medium ${errors.password ? 'border-black bg-white' : 'border-black bg-white'}`}
                placeholder="Enter password"
              />
              {errors.password && <p className="mt-2 text-sm text-black font-semibold">✕ {errors.password}</p>}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black hover:bg-gray-900 text-white font-bold py-3 px-4 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center mt-7 uppercase tracking-wide text-sm"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : 'Sign In'}
            </button>
          </form>
        </div>
        <p className="text-center text-black text-sm mt-10 font-medium">
          © Developed by MUNEZERO FIABLE
        </p>
      </div>
    </div>
  );
}
