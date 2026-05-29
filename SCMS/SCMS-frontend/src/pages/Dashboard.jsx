import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportAPI } from '../services/api';
import { Users, Truck, Package, TrendingUp, ArrowRight, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await reportAPI.getStats();
        setStats(res.data.data);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = stats ? [
    { label: 'Total Suppliers', value: stats.totals.suppliers, icon: Users, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/30', link: '/suppliers' },
    { label: 'Total Shipments', value: stats.totals.shipments, icon: Truck, color: 'from-primary-500 to-primary-600', shadow: 'shadow-primary-500/30', link: '/shipments' },
    { label: 'Total Deliveries', value: stats.totals.deliveries, icon: Package, color: 'from-green-500 to-green-600', shadow: 'shadow-green-500/30', link: '/deliveries' },
    { label: 'Completion Rate', value: `${stats.totals.shipments ? Math.round(((stats.deliveryStats.Completed || 0) / stats.totals.shipments) * 100) : 0}%`, icon: TrendingUp, color: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/30', link: '/reports' },
  ] : [];

  const statusColor = {
    'Pending': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'In Transit': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'Delivered': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'Completed': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'Cancelled': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    'Failed': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    'Partial': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="skeleton h-10 w-64 mb-2"></div>
          <div className="skeleton h-5 w-96"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-32 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-2xl"></div>
          <div className="skeleton h-80 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome to SupplyNet Supply Chain Management System</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, i) => (
          <Link key={i} to={card.link} className="stat-card group animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{card.label}</p>
                <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{card.value}</p>
              </div>
              <div className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center shadow-lg ${card.shadow} group-hover:scale-110 transition-transform`}>
                <card.icon className="w-7 h-7 text-white" />
              </div>
            </div>
            <div className="flex items-center space-x-1 mt-3 text-primary-500 text-sm font-semibold">
              <span>View details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card animate-slide-up" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Shipments</h2>
            <Link to="/shipments" className="text-sm text-primary-500 hover:text-primary-600 font-semibold flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats.recentShipments.length === 0 ? (
            <div className="text-center py-8">
              <Truck className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No shipments yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentShipments.map((s) => (
                <div key={s._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-600 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                      <Truck className="w-5 h-5 text-primary-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">#{s.shipmentNumber}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{s.destination}</p>
                    </div>
                  </div>
                  <span className={`status-badge ${statusColor[s.shipmentStatus] || 'bg-gray-100 text-gray-600'}`}>
                    {s.shipmentStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card animate-slide-up" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Deliveries</h2>
            <Link to="/deliveries" className="text-sm text-primary-500 hover:text-primary-600 font-semibold flex items-center space-x-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats.recentDeliveries.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No deliveries yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentDeliveries.map((d) => (
                <div key={d._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-600 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                      <Package className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">#{d.deliveryCode}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Qty: {d.quantityDelivered}</p>
                    </div>
                  </div>
                  <span className={`status-badge ${statusColor[d.deliveryStatus] || 'bg-gray-100 text-gray-600'}`}>
                    {d.deliveryStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
