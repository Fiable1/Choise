import { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { BarChart3, Download, TrendingUp, Package, Truck, Users, Calendar, Clock } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const ReportPage = () => {
  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);
  const [period, setPeriod] = useState('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, reportRes] = await Promise.all([
        reportAPI.getStats(),
        reportAPI.getReport({ period })
      ]);
      setStats(statsRes.data.data);
      setReport(reportRes.data.data);
    } catch (err) {
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const chartData = report ? {
    labels: report.shipmentsOverTime.map((d) => d._id),
    datasets: [
      {
        label: 'Shipments',
        data: report.shipmentsOverTime.map((d) => d.count),
        backgroundColor: 'rgba(249, 115, 22, 0.8)',
        borderColor: '#F97316',
        borderWidth: 2,
        borderRadius: 8,
      },
      {
        label: 'Deliveries',
        data: report.deliveriesOverTime.map((d) => d.count),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: '#22C55E',
        borderWidth: 2,
        borderRadius: 8,
      }
    ]
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#9CA3AF', font: { weight: 'bold' } } },
      tooltip: { backgroundColor: '#1F2937', titleColor: '#F97316', bodyColor: '#fff', cornerRadius: 8, padding: 12 }
    },
    scales: {
      x: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(156,163,175,0.1)' } },
      y: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(156,163,175,0.1)' }, beginAtZero: true }
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const text = `SUPPLYNET SCMS - REPORT (${period.toUpperCase()})
Generated: ${new Date(report.generatedAt).toLocaleString()}
Period: ${report.period}

SHIPMENTS OVER TIME:
${report.shipmentsOverTime.map(d => `  ${d._id}: ${d.count} shipments`).join('\n') || '  No data'}

DELIVERIES OVER TIME:
${report.deliveriesOverTime.map(d => `  ${d._id}: ${d.count} deliveries`).join('\n') || '  No data'}

TOP SUPPLIERS:
${report.topSuppliers.map(s => `  ${s.name}: ${s.count} shipments`).join('\n') || '  No data'}

TOTAL QUANTITY DELIVERED: ${report.totalQuantityDelivered}
STATUS DISTRIBUTION: ${JSON.stringify(report.statusDistribution)}
`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SCMS_Report_${period}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8"><div className="skeleton h-10 w-64 mb-2"></div><div className="skeleton h-5 w-96"></div></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-32 rounded-2xl"></div>)}
        </div>
        <div className="skeleton h-96 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 animate-fade-in">
        <div>
          <h1 className="page-title flex items-center space-x-3">
            <BarChart3 className="w-8 h-8 text-primary-500" />
            <span>Reports</span>
          </h1>
          <p className="page-subtitle">Analytics and insights for SupplyNet Ltd</p>
        </div>
        <div className="flex space-x-3">
          <div className="relative">
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="select-field min-w-[140px]">
              <option value="daily">Daily (7 days)</option>
              <option value="weekly">Weekly (30 days)</option>
              <option value="monthly">Monthly (12 months)</option>
            </select>
          </div>
          <button onClick={handleDownloadReport} className="btn-primary flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Suppliers', value: stats.totals.suppliers, icon: Users, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/30' },
            { label: 'Total Shipments', value: stats.totals.shipments, icon: Truck, color: 'from-primary-500 to-primary-600', shadow: 'shadow-primary-500/30' },
            { label: 'Total Deliveries', value: stats.totals.deliveries, icon: Package, color: 'from-green-500 to-green-600', shadow: 'shadow-green-500/30' },
            { label: 'In Transit', value: stats.shipmentStats['In Transit'] || 0, icon: Clock, color: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/30' },
          ].map((card, i) => (
            <div key={i} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{card.label}</p>
                  <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{card.value}</p>
                </div>
                <div className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-2xl flex items-center justify-center shadow-lg ${card.shadow}`}>
                  <card.icon className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 card animate-slide-up" style={{ animationDelay: '400ms' }}>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Activity Over Time</h2>
          {chartData && chartData.labels.length > 0 ? (
            <div className="h-80"><Bar data={chartData} options={chartOptions} /></div>
          ) : (
            <div className="h-80 flex items-center justify-center">
              <div className="text-center">
                <BarChart3 className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No activity data for this period</p>
              </div>
            </div>
          )}
        </div>

        <div className="card animate-slide-up" style={{ animationDelay: '500ms' }}>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Shipment Status</h2>
          {report?.statusDistribution && Object.keys(report.statusDistribution).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(report.statusDistribution).map(([status, count]) => {
                const total = Object.values(report.statusDistribution).reduce((a, b) => a + b, 0);
                const pct = Math.round((count / total) * 100);
                const colors = { Pending: 'bg-yellow-500', 'In Transit': 'bg-blue-500', Delivered: 'bg-green-500', Cancelled: 'bg-red-500' };
                return (
                  <div key={status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-gray-700 dark:text-gray-300">{status}</span>
                      <span className="text-gray-500">{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-dark-600 rounded-full h-3">
                      <div className={`${colors[status] || 'bg-gray-400'} h-3 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No status data yet</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card animate-slide-up" style={{ animationDelay: '600ms' }}>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Top Suppliers by Activity</h2>
          {report?.topSuppliers?.length > 0 ? (
            <div className="space-y-3">
              {report.topSuppliers.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-dark-600 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${i === 0 ? 'bg-primary-500' : i === 1 ? 'bg-gray-400' : 'bg-amber-600'}`}>
                      {i + 1}
                    </div>
                    <span className="font-semibold text-gray-900 dark:text-white">{s.name}</span>
                  </div>
                  <span className="text-sm font-bold text-primary-500">{s.count} shipments</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No supplier activity yet</p>
            </div>
          )}
        </div>

        <div className="card animate-slide-up" style={{ animationDelay: '700ms' }}>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Summary</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-primary-500/10 to-primary-600/10 rounded-xl border border-primary-200 dark:border-primary-800">
              <div className="flex items-center space-x-2 mb-2">
                <TrendingUp className="w-5 h-5 text-primary-500" />
                <span className="font-bold text-gray-900 dark:text-white">Total Quantity Delivered</span>
              </div>
              <p className="text-3xl font-extrabold text-primary-500">{report?.totalQuantityDelivered || 0}</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-dark-600 rounded-xl">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Report Period</p>
              <p className="font-bold text-gray-900 dark:text-white capitalize">{period} Report</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-dark-600 rounded-xl">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Generated At</p>
              <p className="font-bold text-gray-900 dark:text-white">
                {report?.generatedAt ? new Date(report.generatedAt).toLocaleString() : 'N/A'}
              </p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-dark-600 rounded-xl">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Suppliers Active</p>
              <p className="font-bold text-gray-900 dark:text-white">{report?.topSuppliers?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
