export default function EmptyState({ title, message, action }) {
  const mark = title?.charAt(0)?.toUpperCase() || 'S';

  return (
    <div className="text-center py-12">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg border border-gray-700 text-xl font-bold text-orange-400">{mark}</span>
      <h3 className="mt-4 text-lg font-medium text-gray-900">{title}</h3>
      <p className="mt-2 text-sm text-gray-500">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
