import { useState, useEffect } from 'react';
import { deliveryAPI, shipmentAPI, supplierAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Package, Plus, Search, Edit3, Trash2, X, Save, Calendar, Hash, ChevronDown } from 'lucide-react';

const initialForm = { shipment: '', supplier: '', deliveryDate: '', quantityDelivered: 1, deliveryStatus: 'Pending', notes: '' };

const DeliveryPage = () => {
  const [deliveries, setDeliveries] = useState([]);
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
    fetchDeliveries();
    fetchShipments();
    fetchSuppliers();
  }, []);

  const fetchDeliveries = async () => {
    try {
      const res = await deliveryAPI.getAll({ search, status: statusFilter, limit: 100 });
      setDeliveries(res.data.data);
    } catch (err) {
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  const fetchShipments = async () => {
    try {
      const res = await shipmentAPI.getAll({ limit: 100 });
      setShipments(res.data.data);
    } catch (err) {}
  };

  const fetchSuppliers = async () => {
    try {
      const res = await supplierAPI.getAll({ limit: 100 });
      setSuppliers(res.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    const delay = setTimeout(() => fetchDeliveries(), 300);
    return () => clearTimeout(delay);
  }, [search, statusFilter]);

  const handleShipmentSelect = async (shipmentId) => {
    if (!shipmentId) {
      setForm((prev) => ({ ...prev, shipment: '', supplier: '' }));
      return;
    }
    try {
      const res = await shipmentAPI.getOne(shipmentId);
      const shipment = res.data.data;
      setForm((prev) => ({
        ...prev,
        shipment: shipment._id,
        supplier: shipment.supplier?._id || '',
        quantityDelivered: shipment.quantity || 1
      }));
      toast.success(`Shipment #${shipment.shipmentNumber} selected - Supplier auto-filled`);
    } catch (err) {
      toast.error('Failed to load shipment details');
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.shipment) errs.shipment = 'Shipment is required';
    if (!form.supplier) errs.supplier = 'Supplier is required';
    if (!form.deliveryDate) errs.deliveryDate = 'Delivery date is required';
    if (!form.quantityDelivered || form.quantityDelivered < 1) errs.quantityDelivered = 'Quantity must be at least 1';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = { ...form, quantityDelivered: parseInt(form.quantityDelivered) };
      if (editMode) {
        await deliveryAPI.update(editId, payload);
        toast.success('Delivery updated successfully');
      } else {
        await deliveryAPI.create(payload);
        toast.success('Delivery created successfully');
      }
      setModalOpen(false);
      setForm(initialForm);
      setEditMode(false);
      fetchDeliveries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (d) => {
    setForm({
      shipment: d.shipment?._id || d.shipment,
      supplier: d.supplier?._id || d.supplier,
      deliveryDate: d.deliveryDate ? d.deliveryDate.split('T')[0] : '',
      quantityDelivered: d.quantityDelivered,
      deliveryStatus: d.deliveryStatus,
      notes: d.notes || ''
    });
    setEditId(d._id);
    setEditMode(true);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this delivery?')) return;
    try {
      await deliveryAPI.delete(id);
      toast.success('Delivery deleted');
      fetchDeliveries();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await deliveryAPI.updateStatus(id, status);
      toast.success(`Status updated to ${status}`);
      fetchDeliveries();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'shipment' && value) handleShipmentSelect(value);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const statusColor = {
    'Pending': 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    'Completed': 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    'Failed': 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    'Partial': 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 animate-fade-in">
        <div>
          <h1 className="page-title flex items-center space-x-3">
            <Package className="w-8 h-8 text-green-500" />
            <span>Deliveries</span>
          </h1>
          <p className="page-subtitle">{deliveries.length} delivery record{deliveries.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); }} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>New Delivery</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search deliveries..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-11" />
        </div>
        <div className="relative">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-field min-w-[160px]">
            <option value="">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Failed">Failed</option>
            <option value="Partial">Partial</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}
        </div>
      ) : deliveries.length === 0 ? (
        <div className="card text-center py-12">
          <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Deliveries Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Record your first delivery to begin tracking</p>
          <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); }} className="btn-primary">New Delivery</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-700 rounded-2xl shadow-lg border border-gray-100 dark:border-dark-600 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="table-header">
                  <th className="px-6 py-4">Delivery #</th>
                  <th className="px-6 py-4">Shipment</th>
                  <th className="px-6 py-4">Supplier</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Qty</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Notes</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-600">
                {deliveries.map((d) => (
                  <tr key={d._id} className="hover:bg-gray-50 dark:hover:bg-dark-600/50 transition-colors">
                    <td className="table-cell font-bold text-green-500">DEL-{String(d.deliveryCode).padStart(4, '0')}</td>
                    <td className="table-cell">SHP-{String(d.shipment?.shipmentNumber || 0).padStart(4, '0')}</td>
                    <td className="table-cell">{d.supplier?.supplierName || 'N/A'}</td>
                    <td className="table-cell">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                    <td className="table-cell font-bold">{d.quantityDelivered}</td>
                    <td className="table-cell">
                      <select
                        value={d.deliveryStatus}
                        onChange={(e) => handleStatusChange(d._id, e.target.value)}
                        className={`status-badge border-0 cursor-pointer font-bold ${statusColor[d.deliveryStatus] || ''}`}
                      >
                        {Object.keys(statusColor).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="table-cell max-w-[150px] truncate text-gray-500">{d.notes || '-'}</td>
                    <td className="table-cell">
                      <div className="flex space-x-1">
                        <button onClick={() => handleEdit(d)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(d._id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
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
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{editMode ? 'Edit Delivery' : 'New Delivery'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-xl"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Select Shipment * (Auto-fills supplier & quantity)</label>
                <div className="relative">
                  <select name="shipment" value={form.shipment} onChange={handleChange} className={`select-field ${errors.shipment ? 'border-red-500' : ''}`}>
                    <option value="">Choose a shipment</option>
                    {shipments.map((s) => (
                      <option key={s._id} value={s._id}>SHP-{String(s.shipmentNumber).padStart(4, '0')} - {s.destination}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
                {errors.shipment && <p className="error-text">{errors.shipment}</p>}
              </div>

              <div>
                <label className="label">Supplier * (Auto-filled from shipment)</label>
                <div className="relative">
                  <select name="supplier" value={form.supplier} onChange={handleChange} className={`select-field ${errors.supplier ? 'border-red-500' : ''}`} disabled={!!form.shipment}>
                    <option value="">Select supplier</option>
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
                  <label className="label">Delivery Date *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="date" name="deliveryDate" value={form.deliveryDate} onChange={handleChange}
                      className={`input-field pl-11 ${errors.deliveryDate ? 'border-red-500' : ''}`} />
                  </div>
                  {errors.deliveryDate && <p className="error-text">{errors.deliveryDate}</p>}
                </div>
                <div>
                  <label className="label">Quantity Delivered *</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="number" name="quantityDelivered" value={form.quantityDelivered} onChange={handleChange} min="1"
                      className={`input-field pl-11 ${errors.quantityDelivered ? 'border-red-500' : ''}`} />
                  </div>
                  {errors.quantityDelivered && <p className="error-text">{errors.quantityDelivered}</p>}
                </div>
              </div>

              <div>
                <label className="label">Delivery Status</label>
                <div className="relative">
                  <select name="deliveryStatus" value={form.deliveryStatus} onChange={handleChange} className="select-field">
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Failed">Failed</option>
                    <option value="Partial">Partial</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="label">Notes</label>
                <textarea name="notes" value={form.notes} onChange={handleChange} rows={2}
                  className="input-field resize-none" placeholder="Optional notes about this delivery" />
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

export default DeliveryPage;
