/**
 * Mengubah judul buku menjadi format slug URL-friendly (huruf kecil dan tanda hubung).
 * Contoh: { id: 1, title: 'Clean Code' } -> '1-clean-code'
 *
 * @param   {object} book - Objek buku yang memiliki id dan title.
 * @returns {string}        Slug URL buku, atau string id jika title kosong.
 */
export function createBookSlug(book) {
  if (!book?.id) return '';
  if (!book?.title) return String(book.id);

  // Ubah judul menjadi huruf kecil, buang karakter spesial, dan ganti spasi dengan '-'
  const titleSlug = String(book.title)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

  return titleSlug ? `${book.id}-${titleSlug}` : String(book.id);
}

/**
 * Mengambil ID numerik buku dari parameter URL slug maupun URL lama (/books/1).
 * Contoh: '1-clean-code' -> '1', '1' -> '1'.
 *
 * @param   {string} slugParam - Parameter :slug dari React Router.
 * @returns {string}             ID numerik dalam bentuk string, atau '' jika tidak valid.
 */
export function extractIdFromSlug(slugParam) {
  if (!slugParam) return '';
  // Ambil angka di bagian paling depan parameter slug
  const match = String(slugParam).match(/^(\d+)/);
  return match ? match[1] : '';
}
