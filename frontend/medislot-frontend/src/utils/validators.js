export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const isStrongPassword = (v) => /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/.test(v);
export const isPhone = (v) => /^[0-9+]{10,15}$/.test(v);
export const PASSWORD_HINT = 'At least 8 characters with a letter and a digit';
