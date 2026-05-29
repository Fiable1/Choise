import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loading from '../components/Loading';
import StatsCard from '../components/StatsCard';
import { formatCurrency, formatDate } from '../utils/helpers';

const quickActions = [
  { to: '/customers', label: 'Add Customer', mark: 'C' },
  { to: '/products', label: 'Add Product', mark: 'P' },
  { to: '/sales', label: 'New Sale', mark: 'S' },
  { to: '/reports', label: 'View Reports', mark: 'R' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try { const res = await api.get('/api/sales/dashboard'); setStats(res.data); }
      catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return <Loading text="Loading dashboard..." />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatsCard label="Total Customers" value={stats?.totalCustomers || 0} color="bg-orange-500" />
        <StatsCard label="Total Products" value={stats?.totalProducts || 0} color="bg-gray-700" />
        <StatsCard label="Total Sales" value={stats?.totalSalesCount || 0} color="bg-orange-500" />
        <StatsCard label="Today's Sales" value={stats?.todaySalesCount || 0} color="bg-gray-700" />
        <StatsCard label="Today's Revenue" value={formatCurrency(stats?.todayRevenue)} color="bg-orange-600" />
        <StatsCard label="Total Revenue" value={formatCurrency(stats?.totalRevenue)} color="bg-gray-800" />
      </div>
      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link key={action.to} to={action.to} className="bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-lg p-4 text-center transition-colors">
              <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-gray-700 text-sm font-bold text-orange-400">{action.mark}</span>
              <p className="text-sm font-medium text-orange-700 mt-2">{action.label}</p>
            </Link>
          ))}
        </div>
      </div>
      {stats?.recentSales?.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200"><h2 className="text-lg font-semibold text-gray-800">Recent Sales</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-200">
                {stats.recentSales.slice(0, 5).map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{s.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{s.customerName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{s.productName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 text-right">{formatCurrency(s.totalAmountPaid)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(s.salesDate)}</td>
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
