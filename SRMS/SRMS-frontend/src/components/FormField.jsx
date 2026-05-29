export default function FormField({ label, name, type = 'text', value, onChange, error, readOnly, required, options, min, step }) {
  const baseClasses = `w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-colors ${error ? 'border-red-500' : 'border-gray-300'} ${readOnly ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : ''}`;
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
      {type === 'select' ? (
        <select name={name} value={value} onChange={onChange} className={baseClasses} required={required}>
          <option value="">Select {label}</option>
          {options?.map(opt => (<option key={opt.value} value={opt.value}>{opt.label}</option>))}
        </select>
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} readOnly={readOnly} required={required} min={min} step={step} className={baseClasses} />
      )}
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}
