/**
 * Memvalidasi format alamat email.
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

/**
 * Memastikan nilai input tidak kosong setelah di-trim.
 */
export function isRequired(value) {
  return String(value ?? '').trim().length > 0;
}

/**
 * Memeriksa panjang minimum karakter input.
 */
export function minLength(value, min = 6) {
  return String(value ?? '').length >= min;
}

/**
 * Memvalidasi format nomor telepon (9-15 karakter angka, +, -, atau spasi).
 */
export function isValidPhone(phone) {
  return /^[0-9+\-\s]{9,15}$/.test(String(phone || '').trim());
}
