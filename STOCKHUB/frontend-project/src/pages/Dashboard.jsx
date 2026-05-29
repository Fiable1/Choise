import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loading from '../components/Loading';
import StatsCard from '../components/StatsCard';
import { formatCurrency, formatDate } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/api/transactions/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <Loading text="Loading dashboard..." />;

  const statCards = [
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: '📦' },
    { label: 'Total Warehouses', value: stats?.totalWarehouses || 0, icon: '🏭' },
    { label: 'Total Transactions', value: stats?.totalTransactions || 0, icon: '🔄' },
    { label: 'Available Stock', value: stats?.availableStock || 0, icon: '📊' },
    { label: 'Total Value', value: formatCurrency(stats?.totalValue), icon: '💰' },
    { label: 'Low Stock Items', value: stats?.lowStockProducts || 0, icon: '⚠️' },
  ];

  const chartData = [
    { name: 'Today In', value: stats?.todayStockIn || 0 },
    { name: 'Today Out', value: stats?.todayStockOut || 0 },
    { name: 'Transactions', value: stats?.todayTransactions || 0 },
  ];

  return (
    <div>
      <h1 className="text-3xl font-black text-black mb-8 tracking-tight">Dashboard</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {statCards.map((card, i) => (
          <StatsCard key={i} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 mb-8">
        <div className="bg-white border-2 border-black rounded-xl shadow-lg p-7">
          <h2 className="text-xl font-black text-black mb-6 tracking-tight">Today's Activity</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="0" stroke="#000" strokeWidth={1} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 'bold' }} stroke="#000" />
              <YAxis tick={{ fontSize: 12, fontWeight: 'bold' }} stroke="#000" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#000', border: '2px solid #000', color: '#fff', borderRadius: '8px', fontWeight: 'bold' }}
                cursor={{ fill: 'rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="value" fill="#000" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border-2 border-black rounded-xl shadow-lg p-7">
          <h2 className="text-xl font-black text-black mb-6 tracking-tight">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/products" className="bg-white border-2 border-black hover:bg-black hover:text-white text-black rounded-lg p-5 text-center transition-colors font-bold">
              <span className="text-3xl block mb-2">📦</span>
              <p className="text-sm">Add Product</p>
            </Link>
            <Link to="/warehouses" className="bg-white border-2 border-black hover:bg-black hover:text-white text-black rounded-lg p-5 text-center transition-colors font-bold">
              <span className="text-3xl block mb-2">🏭</span>
              <p className="text-sm">Add Warehouse</p>
            </Link>
            <Link to="/transactions" className="bg-white border-2 border-black hover:bg-black hover:text-white text-black rounded-lg p-5 text-center transition-colors font-bold">
              <span className="text-3xl block mb-2">🔄</span>
              <p className="text-sm">New Transaction</p>
            </Link>
            <Link to="/reports" className="bg-white border-2 border-black hover:bg-black hover:text-white text-black rounded-lg p-5 text-center transition-colors font-bold">
              <span className="text-3xl block mb-2">📈</span>
              <p className="text-sm">View Reports</p>
            </Link>
          </div>
        </div>
      </div>

      {stats?.recentTransactions?.length > 0 && (
        <div className="bg-white border-2 border-black rounded-xl shadow-lg overflow-hidden">
          <div className="px-7 py-5 border-b-2 border-black bg-white">
            <h2 className="text-xl font-black text-black tracking-tight">Recent Transactions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-black text-white">
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Date</th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Product</th>
                  <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Type</th>
                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black">
                {stats.recentTransactions.slice(0, 5).map((t) => (
                  <tr key={t._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-sm text-black font-medium">{formatDate(t.transactionDate)}</td>
                    <td className="px-5 py-4 text-sm font-bold text-black">{t.productName}</td>
                    <td className="px-5 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wide ${t.transactionType === 'Stock In' ? 'bg-black text-white' : 'bg-gray-200 text-black'}`}>
                        {t.transactionType}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-black font-bold text-right">{t.quantityMoved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
