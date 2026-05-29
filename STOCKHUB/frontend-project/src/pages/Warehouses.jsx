import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import toast from 'react-hot-toast';

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ warehouseCode: '', warehouseName: '', warehouseLocation: '' });

  const fetchWarehouses = async () => {
    try {
      const res = await api.get(`/api/warehouses?search=${search}&page=${page}&limit=10`);
      setWarehouses(res.data.warehouses);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      toast.error('Failed to fetch warehouses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWarehouses(); }, [search, page]);

  const validate = () => {
    const newErrors = {};
    newErrors.warehouseCode = validators.required(form.warehouseCode, 'Warehouse code');
    newErrors.warehouseName = validators.required(form.warehouseName, 'Warehouse name');
    newErrors.warehouseLocation = validators.required(form.warehouseLocation, 'Location');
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
        await api.put(`/api/warehouses/${editing}`, form);
        toast.success('Warehouse updated successfully!');
      } else {
        await api.post('/api/warehouses', form);
        toast.success('Warehouse added successfully!');
      }
      resetForm();
      fetchWarehouses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving warehouse');
    }
  };

  const handleEdit = (warehouse) => {
    setForm({
      warehouseCode: warehouse.warehouseCode,
      warehouseName: warehouse.warehouseName,
      warehouseLocation: warehouse.warehouseLocation
    });
    setEditing(warehouse._id);
    setShowForm(true);
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/warehouses/${deleteId}`);
      toast.success('Warehouse deleted successfully!');
      setDeleteId(null);
      fetchWarehouses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error deleting warehouse');
    }
  };

  const resetForm = () => {
    setForm({ warehouseCode: '', warehouseName: '', warehouseLocation: '' });
    setEditing(null);
    setShowForm(false);
    setErrors({});
  };

  if (loading) return <Loading text="Loading warehouses..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Warehouses</h1>
        <button onClick={() => { setShowForm(!showForm); if (!showForm) resetForm(); }} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          {showForm ? 'Cancel' : '+ Add Warehouse'}
        </button>
      </div>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search warehouses..." />
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">{editing ? 'Edit Warehouse' : 'New Warehouse'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Warehouse Code" name="warehouseCode" value={form.warehouseCode} onChange={handleChange} error={errors.warehouseCode} required />
            <FormField label="Warehouse Name" name="warehouseName" value={form.warehouseName} onChange={handleChange} error={errors.warehouseName} required />
            <FormField label="Location" name="warehouseLocation" value={form.warehouseLocation} onChange={handleChange} error={errors.warehouseLocation} required />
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
                <th className="px-4 py-3 text-left text-sm font-medium">Code</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium">Location</th>
                <th className="px-4 py-3 text-center text-sm font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {warehouses.length === 0 ? (
                <tr><td colSpan="4"><EmptyState icon="🏭" title="No warehouses found" message="Add your first warehouse to get started" action={<button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">+ Add Warehouse</button>} /></td></tr>
              ) : (
                warehouses.map((w) => (
                  <tr key={w._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{w.warehouseCode}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{w.warehouseName}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{w.warehouseLocation}</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <button onClick={() => handleEdit(w)} className="text-orange-500 hover:text-orange-700 mr-3 font-medium">Edit</button>
                      <button onClick={() => setDeleteId(w._id)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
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

      <ConfirmDialog isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="Delete Warehouse" message="Are you sure you want to delete this warehouse? This action cannot be undone." />
    </div>
  );
}
