import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import { formatCurrency, formatDate, getStatusColor } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    productCode: '', productName: '', warehouseCode: '', warehouseName: '',
    transactionDate: '', quantityMoved: '', transactionType: 'Stock In'
  });

  const fetchData = async () => {
    try {
      let url = `/api/transactions?search=${search}&page=${page}&limit=10`;
      if (filterType) url += `&type=${filterType}`;
      
      const [transRes, prodRes, wareRes] = await Promise.all([
        api.get(url),
        api.get('/api/products?limit=100'),
        api.get('/api/warehouses?limit=100')
      ]);
      setTransactions(transRes.data.transactions);
      setTotalPages(transRes.data.totalPages);
      setProducts(prodRes.data.products || prodRes.data);
      setWarehouses(wareRes.data.warehouses || wareRes.data);
    } catch (err) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [search, filterType, page]);

  const validate = () => {
    const newErrors = {};
    newErrors.productCode = validators.required(form.productCode, 'Product');
    newErrors.warehouseCode = validators.required(form.warehouseCode, 'Warehouse');
    newErrors.quantityMoved = validators.number(form.quantityMoved, 'Quantity', 1);
    newErrors.transactionDate = validators.required(form.transactionDate, 'Date');
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'productCode') {
      const product = products.find(p => p.productCode === value);
      setForm({ ...form, productCode: value, productName: product ? product.productName : '' });
    } else if (name === 'warehouseCode') {
      const warehouse = warehouses.find(w => w.warehouseCode === value);
      setForm({ ...form, warehouseCode: value, warehouseName: warehouse ? warehouse.warehouseName : '' });
    } else {
      setForm({ ...form, [name]: value });
    }
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    try {
      if (editing) {
        await api.put(`/api/transactions/${editing}`, form);
        toast.success('Transaction updated successfully!');
      } else {
        await api.post('/api/transactions', form);
        toast.success('Transaction added successfully!');
      }
      resetForm();
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving transaction');
    }
  };

  const handleEdit = (t) => {
    setForm({
      productCode: t.productCode, productName: t.productName,
      warehouseCode: t.warehouseCode, warehouseName: t.warehouseName,
      transactionDate: new Date(t.transactionDate).toISOString().split('T')[0],
      quantityMoved: t.quantityMoved, transactionType: t.transactionType
    });
    setEditing(t._id);
    setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/transactions/${deleteId}`);
      toast.success('Transaction deleted successfully!');
      setDeleteId(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting transaction');
    }
  };

  const downloadReceipt = async (id) => {
    try {
      const res = await api.get(`/api/transactions/${id}/receipt`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Receipt downloaded!');
    } catch (err) {
      toast.error('Failed to download receipt');
    }
  };

  const resetForm = () => {
    setForm({ productCode: '', productName: '', warehouseCode: '', warehouseName: '', transactionDate: '', quantityMoved: '', transactionType: 'Stock In' });
    setEditing(null);
    setShowForm(false);
    setErrors({});
  };

  if (loading) return <Loading text="Loading transactions..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Stock Transactions</h1>
        <button onClick={() => { setShowForm(!showForm); if (!showForm) resetForm(); }} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          {showForm ? 'Cancel' : '+ New Transaction'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search transactions..." /></div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none">
          <option value="">All Types</option>
          <option value="Stock In">Stock In</option>
          <option value="Stock Out">Stock Out</option>
        </select>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Transaction' : 'New Transaction'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Product" name="productCode" type="select" value={form.productCode} onChange={handleChange} error={errors.productCode} required options={products.map(p => ({ value: p.productCode, label: `${p.productCode} - ${p.productName}` }))} />
            <FormField label="Product Name" name="productName" value={form.productName} readOnly />
            <FormField label="Warehouse" name="warehouseCode" type="select" value={form.warehouseCode} onChange={handleChange} error={errors.warehouseCode} required options={warehouses.map(w => ({ value: w.warehouseCode, label: `${w.warehouseCode} - ${w.warehouseName}` }))} />
            <FormField label="Warehouse Name" name="warehouseName" value={form.warehouseName} readOnly />
            <FormField label="Transaction Date" name="transactionDate" type="date" value={form.transactionDate} onChange={handleChange} error={errors.transactionDate} required />
            <FormField label="Quantity Moved" name="quantityMoved" type="number" value={form.quantityMoved} onChange={handleChange} error={errors.quantityMoved} min="1" required />
            <FormField label="Transaction Type" name="transactionType" type="select" value={form.transactionType} onChange={handleChange} required options={[{ value: 'Stock In', label: 'Stock In' }, { value: 'Stock Out', label: 'Stock Out' }]} />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end space-x-3">
              {editing && <button type="button" onClick={resetForm} className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg transition-colors">Cancel</button>}
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-lg transition-colors">{editing ? 'Update' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-900 text-white">
                <th className="px-4 py-3 text-left text-sm font-medium">Receipt #</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Product</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Warehouse</th>
                <th className="px-4 py-3 text-right text-sm font-medium">Qty</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Type</th>
                <th className="px-4 py-3 text-center text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.length === 0 ? (
                <tr><td colSpan="7"><EmptyState icon="🔄" title="No transactions found" message="Create your first transaction to get started" action={<button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">+ New Transaction</button>} /></td></tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{t.receiptNumber || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(t.transactionDate)}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 font-medium">{t.productName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{t.warehouseName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 text-right">{t.quantityMoved}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(t.transactionType)}`}>{t.transactionType}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-center space-x-2">
                      <button onClick={() => downloadReceipt(t._id)} className="text-blue-500 hover:text-blue-700 font-medium" title="Download Receipt">PDF</button>
                      <button onClick={() => handleEdit(t)} className="text-orange-500 hover:text-orange-700 font-medium">Edit</button>
                      <button onClick={() => setDeleteId(t._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-200">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Transaction" message="Are you sure you want to delete this transaction? Stock levels will be adjusted." />
    </div>
  );
}
