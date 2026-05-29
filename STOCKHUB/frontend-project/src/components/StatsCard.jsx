export default function StatsCard({ label, value, icon, color = 'bg-black', trend }) {
  return (
    <div className="bg-white border-2 border-black rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 hover:scale-105 transform">
      <div className="bg-black px-5 py-4 flex items-center justify-between">
        <span className="text-4xl">{icon}</span>
        {trend && (
          <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend > 0 ? 'bg-white text-black' : 'bg-gray-300 text-black'}`}>
            {trend > 0 ? '↑' : '↓'}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-gray-600 text-sm font-bold uppercase tracking-wide">{label}</h3>
        <p className="text-3xl font-black text-black mt-2 tracking-tight">{value}</p>
      </div>
    </div>
  );
}
