export default function Loading({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
      {text && <p className="mt-3 text-sm text-gray-500">{text}</p>}
    </div>
  );
}
