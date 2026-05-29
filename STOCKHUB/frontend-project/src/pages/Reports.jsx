import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import StatsCard from '../components/StatsCard';
import { formatCurrency, formatDate, getStatusColor } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#000000', '#333333', '#666666', '#999999'];

export default function Reports() {
  const [reportType, setReportType] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async (type) => {
    setLoading(true);
    try {
      const res = await api.get(`/api/transactions/reports?type=${type}`);
      setReport(res.data);
    } catch (err) {
      toast.error('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(reportType); }, [reportType]);

  const downloadReport = async (type) => {
    try {
      const res = await api.get(`/api/transactions/reports/pdf/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${type}-report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${type} report downloaded!`);
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  const pieData = report ? [
    { name: 'Stock In', value: report.summary.stockInCount },
    { name: 'Stock Out', value: report.summary.stockOutCount },
  ] : [];

  const stockInData = report?.stockIn?.map(t => ({
    date: new Date(t.transactionDate).toLocaleDateString(),
    qty: t.quantityMoved,
    product: t.productName
  })) || [];

  const stockOutData = report?.stockOut?.map(t => ({
    date: new Date(t.transactionDate).toLocaleDateString(),
    qty: t.quantityMoved,
    product: t.productName
  })) || [];

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8">
        <h1 className="text-3xl font-black text-black mb-3 sm:mb-0 tracking-tight">Inventory Reports</h1>
        <div className="flex flex-wrap gap-3">
          {['daily', 'weekly', 'monthly'].map((type) => (
            <button key={type} onClick={() => setReportType(type)} className={`px-5 py-2 rounded-lg text-sm font-bold transition-colors capitalize uppercase tracking-wide border-2 ${reportType === type ? 'bg-black text-white border-black' : 'bg-white text-black border-black hover:bg-gray-100'}`}>
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <button onClick={() => downloadReport('stock-status')} className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Stock Status PDF
        </button>
        <button onClick={() => downloadReport('stockout')} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          StockOut PDF
        </button>
        <button onClick={() => downloadReport('sales')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          Sales PDF
        </button>
        <button onClick={() => downloadReport('user-activity')} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          User Activity PDF
        </button>
        <button onClick={() => downloadReport('system-activity')} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          System Activity PDF
        </button>
      </div>

      {loading ? <Loading text="Loading report..." /> : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard label="Available Stock" value={report.summary.availableStock} icon="📦" color="bg-orange-500" />
            <StatsCard label="Stock In" value={report.summary.totalStockIn} icon="📥" color="bg-green-500" />
            <StatsCard label="Stock Out" value={report.summary.totalStockOut} icon="📤" color="bg-red-500" />
            <StatsCard label="Total Value" value={formatCurrency(report.summary.totalValue)} icon="💰" color="bg-blue-500" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock Movement</h2>
              {stockInData.length === 0 && stockOutData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No transactions for this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[...stockInData, ...stockOutData]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="qty" fill="#f97316" name="Quantity" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Transaction Distribution</h2>
              {pieData[0]?.value === 0 && pieData[1]?.value === 0 ? (
                <p className="text-gray-500 text-center py-8">No data for this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" labelLine={true} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={100} fill="#8884d8" dataKey="value">
                      {pieData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Products Stock Level</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900 text-white">
                    <th className="px-4 py-3 text-left text-sm font-medium">Code</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Product</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Qty in Stock</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Unit Price</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Total Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {report.products?.length === 0 ? (
                    <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-500">No products found</td></tr>
                  ) : (
                    report.products?.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.productCode}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{p.productName}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-right">{p.quantityInStock}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-right">{formatCurrency(p.unitPrice)}</td>
                        <td className="px-4 py-3 text-sm text-gray-800 font-medium text-right">{formatCurrency(p.quantityInStock * p.unitPrice)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock In Transactions</h2>
              {report.stockIn.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No stock in transactions</p>
              ) : (
                <div className="overflow-x-auto max-h-64">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-green-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-green-700">Date</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-green-700">Product</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-green-700">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-green-100">
                      {report.stockIn.map(t => (
                        <tr key={t._id} className="hover:bg-green-50">
                          <td className="px-3 py-2 text-sm text-gray-600">{formatDate(t.transactionDate)}</td>
                          <td className="px-3 py-2 text-sm text-gray-900">{t.productName}</td>
                          <td className="px-3 py-2 text-sm text-gray-600 text-right">{t.quantityMoved}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Stock Out Transactions</h2>
              {report.stockOut.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No stock out transactions</p>
              ) : (
                <div className="overflow-x-auto max-h-64">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-red-50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-red-700">Date</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-red-700">Product</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-red-700">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-100">
                      {report.stockOut.map(t => (
                        <tr key={t._id} className="hover:bg-red-50">
                          <td className="px-3 py-2 text-sm text-gray-600">{formatDate(t.transactionDate)}</td>
                          <td className="px-3 py-2 text-sm text-gray-900">{t.productName}</td>
                          <td className="px-3 py-2 text-sm text-gray-600 text-right">{t.quantityMoved}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-gray-500">Unable to load report data.</div>
      )}
    </div>
  );
}
