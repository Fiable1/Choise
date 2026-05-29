export const validators = {
  required: (value, fieldName) => { if (!value || (typeof value === 'string' && !value.trim())) return `${fieldName} is required`; return ''; },
  name: (value) => { if (!value) return 'Name is required'; if (!/^[A-Za-z\s]+$/.test(value)) return 'Name must contain only letters'; return ''; },
  phone: (value) => { if (!value) return 'Phone is required'; if (!/^07\d{8}$/.test(value)) return 'Phone must start with 07 with exactly 10 digits'; return ''; },
  number: (value, fieldName, min = 0) => { if (!value && value !== 0) return `${fieldName} is required`; if (isNaN(value) || Number(value) < min) return `${fieldName} must be at least ${min}`; return ''; },
  password: (value) => {
    if (!value) return 'Password is required'; if (value.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(value)) return 'Must contain uppercase'; if (!/[a-z]/.test(value)) return 'Must contain lowercase';
    if (!/[0-9]/.test(value)) return 'Must contain a number'; if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'Must contain special character'; return '';
  }
};
