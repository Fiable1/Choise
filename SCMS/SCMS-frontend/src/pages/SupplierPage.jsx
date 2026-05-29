import { useState, useEffect } from 'react';
import { supplierAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Users, Plus, Search, Edit3, Trash2, X, Save, Phone, MapPin, Mail, User, ChevronDown } from 'lucide-react';

const initialForm = { supplierName: '', telephone: '', address: '', email: '' };

const SupplierPage = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  useEffect(() => {
    fetchSuppliers();
    fetchTemplates();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const res = await supplierAPI.getAll({ search, limit: 100 });
      setSuppliers(res.data.data);
    } catch (err) {
      toast.error('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await supplierAPI.getTemplates();
      setTemplates(res.data.data);
    } catch (err) {}
  };

  useEffect(() => {
    const delay = setTimeout(() => fetchSuppliers(), 300);
    return () => clearTimeout(delay);
  }, [search]);

  const handleTemplateSelect = async (templateId) => {
    setSelectedTemplate(templateId);
    if (!templateId) {
      setForm(initialForm);
      return;
    }
    try {
      const res = await supplierAPI.getTemplate(templateId);
      setForm((prev) => ({ ...prev, ...res.data.data }));
      toast.success('Template applied - you can still edit fields');
    } catch (err) {
      toast.error('Failed to load template');
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.supplierName.trim()) errs.supplierName = 'Supplier name is required';
    if (!form.telephone.trim()) errs.telephone = 'Telephone is required';
    else if (!/^(\+2507\d{8}|07\d{8})$/.test(form.telephone)) {
      errs.telephone = 'Invalid Rwandan phone (+2507XXXXXXXX or 07XXXXXXXX)';
    }
    if (!form.address.trim()) errs.address = 'Address is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Invalid email format';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (editMode) {
        await supplierAPI.update(editId, form);
        toast.success('Supplier updated successfully');
      } else {
        await supplierAPI.create(form);
        toast.success('Supplier created successfully');
      }
      setModalOpen(false);
      setForm(initialForm);
      setEditMode(false);
      setSelectedTemplate('');
      fetchSuppliers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (supplier) => {
    setForm({ supplierName: supplier.supplierName, telephone: supplier.telephone, address: supplier.address, email: supplier.email });
    setEditId(supplier._id);
    setEditMode(true);
    setModalOpen(true);
    setSelectedTemplate('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this supplier?')) return;
    try {
      await supplierAPI.delete(id);
      toast.success('Supplier deleted');
      fetchSuppliers();
    } catch (err) {
      toast.error('Failed to delete supplier');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4 animate-fade-in">
        <div>
          <h1 className="page-title flex items-center space-x-3">
            <Users className="w-8 h-8 text-primary-500" />
            <span>Suppliers</span>
          </h1>
          <p className="page-subtitle">{suppliers.length} supplier{suppliers.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); setSelectedTemplate(''); }} className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Add Supplier</span>
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search suppliers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-11"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton h-20 rounded-2xl"></div>)}
        </div>
      ) : suppliers.length === 0 ? (
        <div className="card text-center py-12">
          <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No Suppliers Yet</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Add your first supplier to get started</p>
          <button onClick={() => { setModalOpen(true); setEditMode(false); setForm(initialForm); }} className="btn-primary">Add Supplier</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((s, i) => (
            <div key={s._id} className="card group animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/20">
                    #{s.supplierCode}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{s.supplierName}</h3>
                    <p className="text-xs text-gray-400">Code: SUP-{String(s.supplierCode).padStart(4, '0')}</p>
                  </div>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(s)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(s._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Phone className="w-4 h-4 text-primary-500" />
                  <span>{s.telephone}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <Mail className="w-4 h-4 text-primary-500" />
                  <span className="truncate">{s.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
                  <MapPin className="w-4 h-4 text-primary-500" />
                  <span className="truncate">{s.address}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content p-6 animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{editMode ? 'Edit Supplier' : 'Add Supplier'}</h2>
              <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-xl transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            {!editMode && (
              <div className="mb-5">
                <label className="label">Quick Fill: Select Template</label>
                <div className="relative">
                  <select value={selectedTemplate} onChange={(e) => handleTemplateSelect(e.target.value)} className="select-field">
                    <option value="">No template (manual entry)</option>
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Supplier Name *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="supplierName" value={form.supplierName} onChange={handleChange}
                    className={`input-field pl-11 ${errors.supplierName ? 'border-red-500' : ''}`} placeholder="Enter supplier name" />
                </div>
                {errors.supplierName && <p className="error-text">{errors.supplierName}</p>}
              </div>

              <div>
                <label className="label">Telephone *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="telephone" value={form.telephone} onChange={handleChange}
                    className={`input-field pl-11 ${errors.telephone ? 'border-red-500' : ''}`} placeholder="+250788123456 or 0788123456" />
                </div>
                {errors.telephone && <p className="error-text">{errors.telephone}</p>}
                <p className="text-xs text-gray-400 mt-1">Rwandan format: +2507XXXXXXXX or 07XXXXXXXX</p>
              </div>

              <div>
                <label className="label">Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" name="address" value={form.address} onChange={handleChange}
                    className={`input-field pl-11 ${errors.address ? 'border-red-500' : ''}`} placeholder="Enter address" />
                </div>
                {errors.address && <p className="error-text">{errors.address}</p>}
              </div>

              <div>
                <label className="label">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="email" name="email" value={form.email} onChange={handleChange}
                    className={`input-field pl-11 ${errors.email ? 'border-red-500' : ''}`} placeholder="supplier@email.com" />
                </div>
                {errors.email && <p className="error-text">{errors.email}</p>}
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

export default SupplierPage;
