import { useState, useEffect } from 'react';
import api from '../services/api';
import Loading from '../components/Loading';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import FormField from '../components/FormField';
import EmptyState from '../components/EmptyState';
import { validators } from '../utils/validators';
import toast from 'react-hot-toast';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ customerNumber: '', firstName: '', lastName: '', telephone: '', address: '' });

  const fetchCustomers = async () => {
    try {
      const res = await api.get(`/api/customers?search=${search}&page=${page}&limit=10`);
      setCustomers(res.data.customers); setTotalPages(res.data.totalPages);
    } catch (err) { toast.error('Failed to fetch customers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomers(); }, [search, page]);

  const validate = () => {
    const newErrors = {};
    newErrors.customerNumber = validators.required(form.customerNumber, 'Customer number');
    newErrors.firstName = validators.name(form.firstName);
    newErrors.lastName = validators.name(form.lastName);
    newErrors.telephone = validators.phone(form.telephone);
    newErrors.address = validators.required(form.address, 'Address');
    setErrors(newErrors);
    return !Object.values(newErrors).some(e => e);
  };

  const handleChange = (e) => { const { name, value } = e.target; setForm({ ...form, [name]: value }); if (errors[name]) setErrors({ ...errors, [name]: '' }); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await api.post('/api/customers', form);
      toast.success('Customer added successfully!');
      setForm({ customerNumber: '', firstName: '', lastName: '', telephone: '', address: '' });
      setShowForm(false); fetchCustomers();
    } catch (err) { toast.error(err.response?.data?.message || 'Error adding customer'); }
  };

  if (loading) return <Loading text="Loading customers..." />;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Customers</h1>
        <button onClick={() => { setShowForm(!showForm); setErrors({}); }} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">{showForm ? 'Cancel' : '+ Add Customer'}</button>
      </div>
      <div className="mb-4"><SearchBar value={search} onChange={setSearch} placeholder="Search customers..." /></div>
      {showForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">New Customer</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormField label="Customer Number" name="customerNumber" value={form.customerNumber} onChange={handleChange} error={errors.customerNumber} required />
            <FormField label="First Name" name="firstName" value={form.firstName} onChange={handleChange} error={errors.firstName} required />
            <FormField label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} error={errors.lastName} required />
            <FormField label="Telephone" name="telephone" value={form.telephone} onChange={handleChange} error={errors.telephone} required />
            <FormField label="Address" name="address" value={form.address} onChange={handleChange} error={errors.address} required />
            <div className="md:col-span-2 lg:col-span-3 flex justify-end"><button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-lg transition-colors">Save Customer</button></div>
          </form>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-900 text-white">
              <th className="px-4 py-3 text-left text-sm font-medium">Customer #</th>
              <th className="px-4 py-3 text-left text-sm font-medium">First Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Last Name</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Telephone</th>
              <th className="px-4 py-3 text-left text-sm font-medium">Address</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-200">
              {customers.length === 0 ? (
                <tr><td colSpan="5"><EmptyState icon="👥" title="No customers found" message="Add your first customer" action={<button onClick={() => setShowForm(true)} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">+ Add Customer</button>} /></td></tr>
              ) : customers.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{c.customerNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.firstName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.lastName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.telephone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{c.address}</td>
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
