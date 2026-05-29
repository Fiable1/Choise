export const validators = {
  name: (value) => {
    if (!value) return 'Name is required';
    if (!/^[A-Za-z\s]+$/.test(value)) return 'Name must contain only letters and spaces';
    if (value.length < 2 || value.length > 50) return 'Name must be between 2 and 50 characters';
    return '';
  },
  phone: (value) => {
    if (!value) return 'Phone number is required';
    if (!/^07\d{8}$/.test(value)) return 'Phone must start with 07 and contain exactly 10 digits';
    return '';
  },
  email: (value) => {
    if (!value) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address';
    return '';
  },
  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(value)) return 'Password must contain at least one number';
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'Password must contain at least one special character';
    return '';
  },
  required: (value, fieldName) => {
    if (!value || (typeof value === 'string' && !value.trim())) return `${fieldName} is required`;
    return '';
  },
  number: (value, fieldName, min = 0) => {
    if (!value && value !== 0) return `${fieldName} is required`;
    if (isNaN(value) || Number(value) < min) return `${fieldName} must be at least ${min}`;
    return '';
  },
  productCode: (value) => {
    if (!value) return 'Product code is required';
    return '';
  },
  warehouseCode: (value) => {
    if (!value) return 'Warehouse code is required';
    return '';
  }
};
