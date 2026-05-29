import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import { formatCurrency, formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    productCode: '', productName: '', category: '', quantityInStock: '',
    unitPrice: '', supplierName: '', dateReceived: '', warehouseCode: ''
  });

  const fetchProducts = async () => {
    try {
      const res = await api.get(`/api/products?search=${search}&page=${page}&limit=10`);
      setProducts(res.data.products);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const res = await api.get('/api/warehouses?limit=100');
      setWarehouses(res.data.warehouses || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchProducts(); }, [search, page]);
  useEffect(() => { fetchWarehouses(); }, []);

  const validate = () => {
    const newErrors = {};
    newErrors.productCode = validators.required(form.productCode, 'Product code');
    newErrors.productName = validators.name(form.productName);
    newErrors.category = validators.required(form.category, 'Category');
    newErrors.quantityInStock = validators.number(form.quantityInStock, 'Quantity', 0);
    newErrors.unitPrice = validators.number(form.unitPrice, 'Unit price', 0);
    newErrors.supplierName = validators.required(form.supplierName, 'Supplier name');
    newErrors.warehouseCode = validators.warehouseCode(form.warehouseCode);
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    try {
      if (editing) {
        await api.put(`/api/products/${editing}`, form);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/api/products', form);
        toast.success('Product added successfully!');
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving product');
    }
  };

  const handleEdit = (product) => {
    setForm({
      productCode: product.productCode,
      productName: product.productName,
      category: product.category,
      quantityInStock: product.quantityInStock,
      unitPrice: product.unitPrice,
      supplierName: product.supplierName,
      dateReceived: new Date(product.dateReceived).toISOString().split('T')[0],
      warehouseCode: product.warehouseCode
    });
    setEditing(product._id);
    setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/products/${deleteId}`);
      toast.success('Product deleted successfully!');
      setDeleteId(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting product');
    }
  };

  const resetForm = () => {
    setForm({ productCode: '', productName: '', category: '', quantityInStock: '', unitPrice: '', supplierName: '', dateReceived: '', warehouseCode: '' });
    setEditing(null);
    setShowForm(false);
    setErrors({});
  };

  if (loading) return <Loading text="Loading products..." />;

  return (
    <div>
      <div className=\"flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4\">
        <h1 className=\"text-3xl font-black text-black tracking-tight\">Products</h1>
        <button onClick={() => { setShowForm(!showForm); if (!showForm) resetForm(); }} className=\"bg-black hover:bg-gray-900 text-white px-6 py-3 rounded-lg text-sm font-bold transition-colors border-2 border-black uppercase tracking-wide\">
          {showForm ? 'Cancel' : '+ Add Product'}
        </button>
      </div>

      <div className="mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
      </div>

      {showForm && (
        <div className="bg-white border-2 border-black rounded-xl shadow-lg p-7 mb-8">
          <h2 className="text-xl font-black text-black mb-6 tracking-tight">{editing ? 'Edit Product' : 'New Product'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <FormField label="Product Code" name="productCode" value={form.productCode} onChange={handleChange} error={errors.productCode} required />
            <FormField label="Product Name" name="productName" value={form.productName} onChange={handleChange} error={errors.productName} required />
            <FormField label="Category" name="category" value={form.category} onChange={handleChange} error={errors.category} required />
            <FormField label="Quantity in Stock" name="quantityInStock" type="number" value={form.quantityInStock} onChange={handleChange} error={errors.quantityInStock} min="0" required />
            <FormField label="Unit Price" name="unitPrice" type="number" value={form.unitPrice} onChange={handleChange} error={errors.unitPrice} min="0" step="0.01" required />
            <FormField label="Supplier Name" name="supplierName" value={form.supplierName} onChange={handleChange} error={errors.supplierName} required />
            <FormField label="Date Received" name="dateReceived" type="date" value={form.dateReceived} onChange={handleChange} error={errors.dateReceived} required />
            <FormField label="Warehouse" name="warehouseCode" type="select" value={form.warehouseCode} onChange={handleChange} error={errors.warehouseCode} required options={warehouses.map(w => ({ value: w.warehouseCode, label: `${w.warehouseCode} - ${w.warehouseName}` }))} />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end space-x-4">
              {editing && <button type="button" onClick={resetForm} className="bg-white text-black border-2 border-black hover:bg-gray-100 font-bold py-3 px-6 rounded-lg transition-colors uppercase tracking-wide">Cancel</button>}
              <button type="submit" className="bg-black hover:bg-gray-900 text-white font-bold py-3 px-6 rounded-lg transition-colors border-2 border-black uppercase tracking-wide">{editing ? 'Update' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border-2 border-black rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-black text-white">
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Code</th>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Name</th>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Category</th>
                <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide">Qty</th>
                <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wide">Price</th>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Supplier</th>
                <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wide">Warehouse</th>
                <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black">
              {products.length === 0 ? (
                <tr><td colSpan="8"><EmptyState icon="📦" title="No products found" message="Add your first product to get started" action={<button onClick={() => setShowForm(true)} className="bg-black hover:bg-gray-900 text-white px-6 py-3 rounded-lg text-sm font-bold border-2 border-black uppercase tracking-wide">+ Add Product</button>} /></td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-sm font-bold text-black">{p.productCode}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium">{p.productName}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium">{p.category}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium text-right">{p.quantityInStock}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium text-right">{formatCurrency(p.unitPrice)}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium">{p.supplierName}</td>
                    <td className="px-5 py-4 text-sm text-black font-medium">{p.warehouseCode}</td>
                    <td className="px-5 py-4 text-sm text-center">
                      <button onClick={() => handleEdit(p)} className="text-black hover:text-gray-600 mr-4 font-bold uppercase tracking-wide text-xs">Edit</button>
                      <button onClick={() => setDeleteId(p._id)} className="text-black hover:text-gray-600 font-bold uppercase tracking-wide text-xs">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-4 border-t-2 border-black bg-white">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </div>

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Product" message="Are you sure you want to delete this product? This action cannot be undone." />
    </div>
  );
}
