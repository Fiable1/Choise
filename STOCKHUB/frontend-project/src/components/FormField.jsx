export default function FormField({ label, name, type = 'text', value, onChange, error, readOnly, required, options, min, step, placeholder }) {
  const baseClasses = `w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-black outline-none transition-colors font-medium ${
    error ? 'border-black bg-white' : 'border-black bg-white'
  } ${readOnly ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''}`;

  return (
    <div>
      <label className="block text-sm font-bold text-black mb-2 uppercase tracking-wide">
        {label} {required && <span className="text-black">*</span>}
      </label>
      {type === 'select' ? (
        <select name={name} value={value} onChange={onChange} className={baseClasses} required={required}>
          <option value="">Select {label}</option>
          {options?.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          readOnly={readOnly}
          required={required}
          min={min}
          step={step}
          placeholder={placeholder}
          className={baseClasses}
        />
      )}
      {error && <p className="mt-2 text-sm text-black font-semibold">✗ {error}</p>}
    </div>
  );
}
