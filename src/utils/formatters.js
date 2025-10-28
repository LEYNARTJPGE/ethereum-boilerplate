// Utility functions for formatting data

// Format Philippine Peso currency
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₱0.00';
  
  const number = parseFloat(amount);
  if (isNaN(number)) return '₱0.00';
  
  return `₱${number.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Format date to readable format
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Format date to short format
export const formatDateShort = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  return date.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// Format date for input fields (YYYY-MM-DD)
export const formatDateForInput = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  return date.toISOString().split('T')[0];
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    paid: '#52c41a',
    pending: '#faad14',
    'due-soon': '#ff7a45',
    overdue: '#f5222d',
    active: '#1890ff',
    completed: '#52c41a',
    cancelled: '#8c8c8c',
  };
  return colors[status] || '#d9d9d9';
};

// Get status badge
export const getStatusBadge = (status) => {
  const badges = {
    paid: { text: 'Paid', color: 'success' },
    pending: { text: 'Pending', color: 'warning' },
    'due-soon': { text: 'Due Soon', color: 'orange' },
    overdue: { text: 'Overdue', color: 'error' },
    active: { text: 'Active', color: 'processing' },
    completed: { text: 'Completed', color: 'success' },
    cancelled: { text: 'Cancelled', color: 'default' },
  };
  return badges[status] || { text: status, color: 'default' };
};

// Calculate days until due
export const getDaysUntilDue = (dueDate) => {
  if (!dueDate) return null;
  
  const today = new Date();
  const due = new Date(dueDate);
  const diffTime = due - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

// Format phone number
export const formatPhoneNumber = (phone) => {
  if (!phone) return 'N/A';
  return phone;
};

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return ((value / total) * 100).toFixed(2);
};
