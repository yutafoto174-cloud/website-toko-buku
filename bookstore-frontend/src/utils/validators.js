export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isRequired(value) {
  return String(value ?? '').trim().length > 0;
}

export function minLength(value, min = 6) {
  return String(value ?? '').length >= min;
}

export function isValidPhone(phone) {
  return /^[0-9+\-\s]{9,15}$/.test(String(phone || '').trim());
}
