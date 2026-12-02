/**
 * Memformat angka menjadi string mata uang Rupiah (IDR) tanpa desimal.
 * @param {number|string} amount - Nominal harga yang akan diformat.
 */
export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value);
}

export default formatCurrency;
