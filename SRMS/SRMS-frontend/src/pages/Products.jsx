import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ productCode: '', productName: '', quantitySold: '0', unitPrice: '' });

  const fetchProducts = async () => {
    try {
      const res = await api.get(`/api/products?search=${search}&page=${page}&limit=10`);
      setProducts(res.data.products); setTotalPages(res.data.totalPages);
    } catch (err) { toast.error('Failed to fetch products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [search, page]);

  const validate = () => {
    const newErrors = {};
    newErrors.productCode = validators.required(form.productCode, 'Product code');
    newErrors.productName = validators.required(form.productName, 'Product name');
    newErrors.unitPrice = validators.number(form.unitPrice, 'Unit price', 0);
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (e) => { const { name, value } = e.target; setForm({ ...form, [name]: value }); if (errors[name]) setErrors({ ...errors, [name]: '' }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await api.post('/api/products', form);
      toast.success('Product added successfully!');
      setForm({ productCode: '', productName: '', quantitySold: '0', unitPrice: '' });
      setShowForm(false); fetchProducts();
    } catch (err) { toast.error(err.response?.data?.message || 'Error adding product'); }
  };

  if (loading) return <Loading text="Loading products..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Products</h1>
        <button onClick={() => { setShowForm(!showForm); setErrors({}); }} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">{showForm ? 'Cancel' : '+ Add Product'}</button>
      </div>
      <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder="Search products..." /></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">New Product</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Product Code" name="productCode" value={form.productCode} onChange={handleChange} error={errors.productCode} required />
            <FormField label="Product Name" name="productName" value={form.productName} onChange={handleChange} error={errors.productName} required />
            <FormField label="Quantity Sold" name="quantitySold" type="number" value={form.quantitySold} onChange={handleChange} min="0" readOnly />
            <FormField label="Unit Price" name="unitPrice" type="number" value={form.unitPrice} onChange={handleChange} error={errors.unitPrice} min="0" step="0.01" required />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end"><button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-lg transition-colors">Save Product</button></div>
          </form>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-900 text-white">
              <th className="px-4 py-3 text-left text-sm font-medium">Code</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Qty Sold</th>
              <th className="px-4 py-3 text-right text-sm font-medium">Unit Price</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-200">
              {products.length === 0 ? (
                <tr><td colSpan="4"><EmptyState icon="📦" title="No products found" message="Add your first product" action={<button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">+ Add Product</button>} /></td></tr>
              ) : products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.productCode}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.productName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 text-right">{p.quantitySold}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 text-right">{formatCurrency(p.unitPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-200"><Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} /></div>
      </div>
    </div>
  );
}
