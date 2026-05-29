export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black bg-opacity-40" onClick={onClose}></div>
        <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-8 mx-auto border-2 border-black">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-14 w-14 rounded-lg bg-white border-2 border-black mb-6">
              <svg className="h-7 w-7 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-black text-black mb-3 tracking-tight">{title}</h3>
            <p className="text-base text-gray-700 mb-7 font-medium">{message}</p>
            <div className="flex justify-center space-x-4">
              <button onClick={onClose} className="px-6 py-3 bg-white text-black border-2 border-black rounded-lg hover:bg-gray-100 transition-colors font-bold uppercase tracking-wide">
                Cancel
              </button>
              <button onClick={onConfirm} className="px-6 py-3 bg-black text-white border-2 border-black rounded-lg hover:bg-gray-900 transition-colors font-bold uppercase tracking-wide">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
