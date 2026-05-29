import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import StatsCard from '../components/StatsCard';
import { formatCurrency, formatDate } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#f0cf68', '#d4af37', '#9b7420', '#151515'];

export default function Reports() {
  const [reportType, setReportType] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async (type) => {
    setLoading(true);
    try { const res = await api.get(`/api/sales/reports?type=${type}`); setReport(res.data); }
    catch (err) { toast.error('Failed to fetch report'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReport(reportType); }, [reportType]);

  const downloadReport = async (type) => {
    try {
      const res = await api.get(`/api/sales/reports/pdf/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a'); link.href = url; link.setAttribute('download', `${type}-report.pdf`);
      document.body.appendChild(link); link.click(); link.remove();
      toast.success(`${type} report downloaded!`);
    } catch (err) { toast.error('Failed to download report'); }
  };

  const pieData = report ? [
    { name: 'Cash', value: report.sales.filter(s => s.paymentMethod === 'Cash').length },
    { name: 'Mobile Money', value: report.sales.filter(s => s.paymentMethod === 'Mobile Money').length },
    { name: 'Bank Transfer', value: report.sales.filter(s => s.paymentMethod === 'Bank Transfer').length },
    { name: 'Card', value: report.sales.filter(s => s.paymentMethod === 'Card').length },
  ] : [];

  const salesByDate = report?.sales?.reduce((acc, s) => {
    const date = formatDate(s.salesDate);
    const existing = acc.find(a => a.date === date);
    if (existing) { existing.amount += s.totalAmountPaid; existing.count += 1; }
    else acc.push({ date, amount: s.totalAmountPaid, count: 1 });
    return acc;
  }, []) || [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-3 sm:mb-0">Sales Reports</h1>
        <div className="flex flex-wrap gap-2">
          {['daily', 'weekly', 'monthly'].map((type) => (
            <button key={type} onClick={() => setReportType(type)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${reportType === type ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>{type}</button>
          ))}
        </div>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => downloadReport('sales')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Sales PDF
        </button>
        <button onClick={() => downloadReport('customers')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Customers PDF
        </button>
        <button onClick={() => downloadReport('products')} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Products PDF
        </button>
      </div>
      {loading ? <Loading text="Loading report..." /> : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard label="Total Sales" value={report.summary.totalSales} icon="💰" color="bg-orange-500" />
            <StatsCard label="Total Customers" value={report.summary.totalCustomers} icon="👥" color="bg-blue-500" />
            <StatsCard label="Total Products" value={report.summary.totalProducts} icon="📦" color="bg-gray-700" />
            <StatsCard label="Total Revenue" value={formatCurrency(report.summary.totalRevenue)} icon="💵" color="bg-green-500" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales by Date</h2>
              {salesByDate.length === 0 ? <p className="text-gray-500 text-center py-8">No sales for this period</p> : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesByDate}><CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.22)" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Legend /><Bar dataKey="amount" fill="#d4af37" name="Revenue" /></BarChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Payment Methods</h2>
              {pieData.every(d => d.value === 0) ? <p className="text-gray-500 text-center py-8">No data</p> : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart><Pie data={pieData} cx="50%" cy="50%" labelLine={true} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={100} dataKey="value">
                    {pieData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                  </Pie><Tooltip /></PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200"><h2 className="text-lg font-semibold text-gray-800">Sales Details</h2></div>
            <div className="overflow-x-auto max-h-64">
              <table className="w-full">
                <thead className="sticky top-0 bg-gray-50"><tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr></thead>
                <tbody className="divide-y divide-gray-200">
                  {report.sales.map(s => (
                    <tr key={s._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{s.invoiceNumber}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{s.customerName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{s.productName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 text-right">{formatCurrency(s.totalAmountPaid)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{s.paymentMethod}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(s.salesDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : <div className="text-center py-12 text-gray-500">Unable to load report data.</div>}
    </div>
  );
}
