/**
 * Memformat tanggal ke format lokal Indonesia (contoh: 01 Desember 2026).
 * @param {string|Date} dateInput - Nilai tanggal input.
 * @param {Intl.DateTimeFormatOptions} [options={}] - Opsi tambahan format tanggal.
 */
export function formatDate(dateInput, options = {}) {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(date);
}

export default formatDate;
