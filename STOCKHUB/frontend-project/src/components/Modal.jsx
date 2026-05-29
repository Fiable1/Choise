import { useState } from 'react';

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-black bg-opacity-40" onClick={onClose}></div>
        <div className={`relative bg-white rounded-xl shadow-2xl ${sizes[size]} w-full p-8 mx-auto border-2 border-black`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-black text-black tracking-tight">{title}</h3>
            <button onClick={onClose} className="text-black hover:text-gray-600 transition-colors hover:bg-gray-100 p-2 rounded-lg">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
