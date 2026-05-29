export default function Loading({ size = 'md', text = 'Loading...' }) {
  const sizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };
  
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className={`animate-spin rounded-full ${sizes[size]} border-4 border-black border-t-white`}></div>
      {text && <p className="mt-4 text-base text-black font-medium tracking-tight">{text}</p>}
    </div>
  );
}
