export const formatCurrency = (amount) => {
  return `$${Number(amount || 0).toFixed(2)}`;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStatusColor = (type) => {
  return type === 'Stock In' 
    ? 'bg-green-100 text-green-700' 
    : 'bg-red-100 text-red-700';
};

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};
