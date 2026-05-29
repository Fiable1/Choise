import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import { formatCurrency, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    invoiceNumber: '', customerNumber: '', customerName: '', productCode: '', productName: '',
    quantitySold: '', unitPrice: '', totalAmountPaid: '', salesDate: '', paymentMethod: 'Cash'
  });

  const fetchData = async () => {
    try {
      let url = `/api/sales?search=${search}&page=${page}&limit=10`;
      if (filterPayment) url += `&payment=${filterPayment}`;
      const [salesRes, custRes, prodRes] = await Promise.all([
        api.get(url), api.get('/api/customers?limit=100'), api.get('/api/products?limit=100')
      ]);
      setSales(salesRes.data.sales); setTotalPages(salesRes.data.totalPages);
      setCustomers(custRes.data.customers || custRes.data);
      setProducts(prodRes.data.products || prodRes.data);
    } catch (err) { toast.error('Failed to fetch data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [search, filterPayment, page]);

  const validate = () => {
    const newErrors = {};
    newErrors.invoiceNumber = validators.required(form.invoiceNumber, 'Invoice number');
    newErrors.customerNumber = validators.required(form.customerNumber, 'Customer');
    newErrors.productCode = validators.required(form.productCode, 'Product');
    newErrors.quantitySold = validators.number(form.quantitySold, 'Quantity', 1);
    newErrors.salesDate = validators.required(form.salesDate, 'Sales date');
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'customerNumber') {
      const c = customers.find(c => c.customerNumber === value);
      setForm({ ...form, customerNumber: value, customerName: c ? `${c.firstName} ${c.lastName}` : '' });
    } else if (name === 'productCode') {
      const p = products.find(p => p.productCode === value);
      setForm({ ...form, productCode: value, productName: p ? p.productName : '', unitPrice: p ? p.unitPrice : form.unitPrice });
    } else if (name === 'quantitySold') {
      const qty = parseInt(value) || 0;
      const price = parseFloat(form.unitPrice) || 0;
      setForm({ ...form, quantitySold: value, totalAmountPaid: (qty * price).toFixed(2) });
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
        await api.put(`/api/sales/${editing}`, form);
        toast.success('Sale updated successfully!');
      } else {
        await api.post('/api/sales', form);
        toast.success('Sale added successfully!');
      }
      resetForm(); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving sale'); }
  };

  const handleEdit = (s) => {
    setForm({
      invoiceNumber: s.invoiceNumber, customerNumber: s.customerNumber, customerName: s.customerName,
      productCode: s.productCode, productName: s.productName, quantitySold: s.quantitySold,
      unitPrice: s.unitPrice, totalAmountPaid: s.totalAmountPaid,
      salesDate: new Date(s.salesDate).toISOString().split('T')[0], paymentMethod: s.paymentMethod
    });
    setEditing(s._id); setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/sales/${deleteId}`);
      toast.success('Sale deleted successfully!'); setDeleteId(null); fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error deleting sale'); }
  };

  const downloadReceipt = async (id) => {
    try {
      const res = await api.get(`/api/sales/${id}/receipt`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a'); link.href = url; link.setAttribute('download', `receipt-${id}.pdf`);
      document.body.appendChild(link); link.click(); link.remove();
      toast.success('Receipt downloaded!');
    } catch (err) { toast.error('Failed to download receipt'); }
  };

  const resetForm = () => {
    setForm({ invoiceNumber: '', customerNumber: '', customerName: '', productCode: '', productName: '', quantitySold: '', unitPrice: '', totalAmountPaid: '', salesDate: '', paymentMethod: 'Cash' });
    setEditing(null); setShowForm(false); setErrors({});
  };

  if (loading) return <Loading text="Loading sales..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Sales</h1>
        <button onClick={() => { setShowForm(!showForm); if (!showForm) resetForm(); }} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">{showForm ? 'Cancel' : '+ New Sale'}</button>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        <div className="flex-1"><SearchBar value={search} onChange={setSearch} placeholder="Search sales..." /></div>
        <select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none">
          <option value="">All Payment Methods</option>
          <option value="Cash">Cash</option><option value="Mobile Money">Mobile Money</option>
          <option value="Bank Transfer">Bank Transfer</option><option value="Card">Card</option>
        </select>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Sale' : 'New Sale'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Invoice Number" name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} error={errors.invoiceNumber} required />
            <FormField label="Customer" name="customerNumber" type="select" value={form.customerNumber} onChange={handleChange} error={errors.customerNumber} required options={customers.map(c => ({ value: c.customerNumber, label: `${c.customerNumber} - ${c.firstName} ${c.lastName}` }))} />
            <FormField label="Customer Name" name="customerName" value={form.customerName} readOnly />
            <FormField label="Product" name="productCode" type="select" value={form.productCode} onChange={handleChange} error={errors.productCode} required options={products.map(p => ({ value: p.productCode, label: `${p.productCode} - ${p.productName}` }))} />
            <FormField label="Product Name" name="productName" value={form.productName} readOnly />
            <FormField label="Quantity Sold" name="quantitySold" type="number" value={form.quantitySold} onChange={handleChange} error={errors.quantitySold} min="1" required />
            <FormField label="Unit Price" name="unitPrice" type="number" value={form.unitPrice} onChange={handleChange} min="0" step="0.01" readOnly />
            <FormField label="Total Amount" name="totalAmountPaid" type="number" value={form.totalAmountPaid} onChange={handleChange} min="0" step="0.01" readOnly />
            <FormField label="Sales Date" name="salesDate" type="date" value={form.salesDate} onChange={handleChange} error={errors.salesDate} required />
            <FormField label="Payment Method" name="paymentMethod" type="select" value={form.paymentMethod} onChange={handleChange} required options={[{ value: 'Cash', label: 'Cash' }, { value: 'Mobile Money', label: 'Mobile Money' }, { value: 'Bank Transfer', label: 'Bank Transfer' }, { value: 'Card', label: 'Card' }]} />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end space-x-3">
              {editing && <button type="button" onClick={resetForm} className="bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-6 rounded-lg">Cancel</button>}
              <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-lg">{editing ? 'Update' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-900 text-white">
              <th className="px-4 py-3 text-left text-sm font-medium">Invoice #</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Customer</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Product</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Qty</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Amount</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Payment</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Date</th>
              <th className="px-4 py-3 text-center text-sm font-medium">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-200">
              {sales.length === 0 ? (
                <tr><td colSpan="8"><EmptyState icon="💰" title="No sales found" message="Record your first sale" action={<button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">+ New Sale</button>} /></td></tr>
              ) : sales.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{s.invoiceNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.customerName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{s.productName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 text-right">{s.quantitySold}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 text-right">{formatCurrency(s.totalAmountPaid)}</td>
                  <td className="px-4 py-3 text-sm"><span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">{s.paymentMethod}</span></td>
                  <td className="px-4 py-3 text-sm text-gray-600">{formatDate(s.salesDate)}</td>
                  <td className="px-4 py-3 text-sm text-center space-x-2">
                    <button onClick={() => downloadReceipt(s._id)} className="text-blue-500 hover:text-blue-700 font-medium">PDF</button>
                    <button onClick={() => handleEdit(s)} className="text-orange-500 hover:text-orange-700 font-medium">Edit</button>
                    <button onClick={() => setDeleteId(s._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-200"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
      </div>
      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Sale" message="Are you sure you want to delete this sale?" />
    </div>
  );
}
