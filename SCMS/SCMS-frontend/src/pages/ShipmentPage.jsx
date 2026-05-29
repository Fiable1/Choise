import { useState, useEffect } from 'react';
import { shipmentAPI, supplierAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Truck, Plus, Search, Edit3, Trash2, X, Save, MapPin, Calendar, Package, ChevronDown } from 'lucide-react';

const initialForm = { supplier: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '', items: '', quantity: 1 };

const ShipmentPage = () => {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchShipments();
    fetchSuppliers();
  }, []);

  const fetchShipments = async () => {
    try {
      const res = await shipmentAPI.getAll({ search, status: statusFilter, limit: 100 });
      setShipments(res.data.data);
    } catch (err) {
      toast.error('Failed to load shipments');
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierAPI.getAll({ limit: 100 });
      setSuppliers(res.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    const delay = setTimeout(() => fetchShipments(), 300);
    return () => clearTimeout(delay);
  }, [search, statusFilter]);

  const validate = () => {
    const errs = {};
    if (!form.supplier) errs.supplier = 'Supplier is required';
    if (!form.shipmentDate) errs.shipmentDate = 'Shipment date is required';
    if (!form.destination.trim()) errs.destination = 'Destination is required';
    if (form.quantity < 1) errs.quantity = 'Quantity must be at least 1';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = { ...form, quantity: parseInt(form.quantity) };
      if (editMode) {
        await shipmentAPI.update(editId, payload);
        toast.success('Shipment updated successfully');
      } else {
        await shipmentAPI.create(payload);
        toast.success('Shipment created successfully');
      }
      setModalOpen(false);
      setForm(initialForm);
      setEditMode(false);
      fetchShipments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (s) => {
    setForm({
      supplier: s.supplier?._id || s.supplier,
      shipmentDate: s.shipmentDate ? s.shipmentDate.split('T')[0] : '',
      shipmentStatus: s.shipmentStatus,
      destination: s.destination,
      items: s.items || '',
      quantity: s.quantity || 1
    });
    setEditId(s._id);
    setEditMode(true);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this shipment?')) return;
    try {
      await shipmentAPI.delete(id);
      toast.success('Shipment deleted');
      fetchShipments();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await shipmentAPI.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      fetchShipments();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const statusColor = {
    'Pending': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'In Transit': 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    'Delivered': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'Cancelled': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 animate-fade-in">
        <div>
          <h1 className="page-title flex items-center space-x-3">
            <Truck className="w-8 h-8 text-primary-500" />
            <span>Shipments</span>
          </h1>
          <p className="page-subtitle">{shipments.length} shipment{shipments.length !== 1 ? 's' : ''} recorded</p>
        </div>
        <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); }} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>New Shipment</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search shipments..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-11" />
        </div>
        <div className="relative">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-field min-w-[160px]">
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Transit">In Transit</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}
        </div>
      ) : shipments.length === 0 ? (
        <div className="card text-center py-12">
          <Truck className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Shipments Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Record your first shipment to begin tracking</p>
          <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); }} className="btn-primary">New Shipment</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-700 rounded-2xl shadow-lg border border-gray-100 dark:border-dark-600 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header">
                  <th className="px-6 py-4">Shipment #</th>
                  <th className="px-6 py-4">Supplier</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Destination</th>
                  <th className="px-6 py-4">Items</th>
                  <th className="px-6 py-4">Qty</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-600">
                {shipments.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-dark-600/50 transition-colors">
                    <td className="table-cell font-bold text-primary-500">SHP-{String(s.shipmentNumber).padStart(4, '0')}</td>
                    <td className="table-cell">{s.supplier?.supplierName || 'N/A'}</td>
                    <td className="table-cell">{new Date(s.shipmentDate).toLocaleDateString()}</td>
                    <td className="table-cell max-w-[200px] truncate">{s.destination}</td>
                    <td className="table-cell max-w-[150px] truncate">{s.items || '-'}</td>
                    <td className="table-cell">{s.quantity}</td>
                    <td className="table-cell">
                      <select
                        value={s.shipmentStatus}
                        onChange={(e) => handleStatusChange(s._id, e.target.value)}
                        className={`status-badge border-0 cursor-pointer font-bold ${statusColor[s.shipmentStatus] || ''}`}
                      >
                        {Object.keys(statusColor).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="table-cell">
                      <div className="flex space-x-1">
                        <button onClick={() => handleEdit(s)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(s._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{editMode ? 'Edit Shipment' : 'New Shipment'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-xl"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Supplier *</label>
                <div className="relative">
                  <select name="supplier" value={form.supplier} onChange={handleChange} className={`select-field ${errors.supplier ? 'border-red-500' : ''}`}>
                    <option value="">Select a supplier</option>
                    {suppliers.map((s) => (
                      <option key={s._id} value={s._id}>#{s.supplierCode} - {s.supplierName}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
                {errors.supplier && <p className="error-text">{errors.supplier}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Shipment Date *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="date" name="shipmentDate" value={form.shipmentDate} onChange={handleChange}
                      className={`input-field pl-11 ${errors.shipmentDate ? 'border-red-500' : ''}`} />
                  </div>
                  {errors.shipmentDate && <p className="error-text">{errors.shipmentDate}</p>}
                </div>
                <div>
                  <label className="label">Status</label>
                  <div className="relative">
                    <select name="shipmentStatus" value={form.shipmentStatus} onChange={handleChange} className="select-field">
                      <option value="Pending">Pending</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Destination *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="destination" value={form.destination} onChange={handleChange}
                    className={`input-field pl-11 ${errors.destination ? 'border-red-500' : ''}`} placeholder="Enter destination" />
                </div>
                {errors.destination && <p className="error-text">{errors.destination}</p>}
              </div>

              <div>
                <label className="label">Items Description</label>
                <div className="relative">
                  <Package className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea name="items" value={form.items} onChange={handleChange} rows={2}
                    className="input-field pl-11 resize-none" placeholder="Describe items being shipped" />
                </div>
              </div>

              <div>
                <label className="label">Quantity</label>
                <input type="number" name="quantity" value={form.quantity} onChange={handleChange} min="1"
                  className={`input-field ${errors.quantity ? 'border-red-500' : ''}`} />
                {errors.quantity && <p className="error-text">{errors.quantity}</p>}
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 flex items-center justify-center space-x-2">
                  <Save className="w-4 h-4" />
                  <span>{editMode ? 'Update' : 'Create'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShipmentPage;
