export default function StatsCard({ label, value, color = 'bg-orange-500' }) {
  const mark = label?.charAt(0)?.toUpperCase() || 'S';

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className={`${color} px-4 py-3 flex items-center justify-between`}>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-700 text-sm font-bold">{mark}</span>
      </div>
      <div className="p-4">
        <h3 className="text-gray-500 text-sm font-medium">{label}</h3>
        <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
    </div>
  );
}
