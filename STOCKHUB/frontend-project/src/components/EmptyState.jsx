export default function EmptyState({ icon = '📦', title, message, action }) {
  return (
    <div className="text-center py-16">
      <span className="text-6xl">{icon}</span>
      <h3 className="mt-5 text-2xl font-black text-black tracking-tight">{title}</h3>
      <p className="mt-3 text-base text-gray-600 font-medium max-w-sm mx-auto">{message}</p>
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
