export const formatDate = (date) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
export const formatCurrency = (amount) => `$${Number(amount || 0).toFixed(2)}`;
