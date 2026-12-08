
import { useState } from 'react';
import aiService from '../../services/aiService';
import BookCard from '../../components/books/BookCard';

const examplePrompts = [
  'Saya ingin belajar pemrograman Python dari dasar.',
  'Rekomendasikan buku tentang bisnis dan kewirausahaan.',
  'Saya ingin membaca novel yang menarik.',
];

/**
 * Halaman / komponen chatbot Rekomendasi Buku Pintar berbasis Gemini AI.
 * Ditampilkan di Beranda ("/"), rute publik ("/ai-recommendations"), dan area customer.
 */
export default function AIRecommendation() {
  const [prompt, setPrompt] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  /**
   * Mengirimkan prompt kebutuhan membaca ke API AI dan menampilkan hasil rekomendasi buku.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (prompt.trim().length < 5) {
      setError('Ceritakan kebutuhan membaca Anda minimal 5 karakter.');
      return;
    }

    setLoading(true);
    setError('');
    setHasSearched(false);
    setRecommendations([]);

    try {
      const response = await aiService.getRecommendations(prompt.trim());

      if (!response.success) {
        throw new Error(response.message || 'Gagal mendapatkan rekomendasi.');
      }

      setRecommendations(response.data || []);
      setHasSearched(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Terjadi kesalahan saat menghubungi layanan AI.'
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mengisi textarea prompt secara cepat dari tombol contoh kebutuhan.
   */
  const handleExample = (example) => {
    setPrompt(example);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-sm font-semibold text-blue-600">
          PUSTAKAKU AI
        </span>
        <h1 className="text-2xl font-bold text-slate-800 mt-1">
          Rekomendasi Buku Pintar
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Ceritakan buku seperti apa yang Anda cari. AI akan membantu
          menemukan buku yang sesuai dari katalog PustakaKu.
        </p>
      </div>

      {/* Form pencarian AI */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 md:p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <label
            htmlFor="ai-prompt"
            className="block font-semibold text-slate-800"
          >
            Buku seperti apa yang sedang Anda cari?
          </label>

          <textarea
            id="ai-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Contoh: Saya ingin belajar web development untuk pemula..."
            rows={4}
            maxLength={1000}
            disabled={loading}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-100"
          />

          <div className="flex justify-between text-xs text-slate-500">
            <span>Ceritakan kebutuhan Anda secara bebas.</span>
            <span>{prompt.length}/1000</span>
          </div>

          <button
            type="submit"
            disabled={loading || prompt.trim().length < 5}
            className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Sedang mencari buku...' : 'Cari Rekomendasi Buku'}
          </button>
        </form>

        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-600 mb-2">
            Contoh kebutuhan:
          </p>

          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => handleExample(example)}
                disabled={loading}
                className="text-xs text-blue-700 bg-white border border-blue-200 rounded-full px-3 py-2 hover:bg-blue-100 disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600 mx-auto" />
          <p className="mt-4 text-sm font-medium text-slate-700">
            AI sedang menganalisis kebutuhan Anda...
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Mohon tunggu beberapa saat.
          </p>
        </div>
      )}

      {/* Hasil rekomendasi */}
      {!loading && hasSearched && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Hasil Rekomendasi
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Berikut buku yang dipilih berdasarkan kebutuhan Anda.
            </p>
          </div>

          {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {recommendations.map((book) => {
                const normalizedBook = {
                  ...book,
                  category:
                    typeof book.category === 'string'
                      ? { name: book.category }
                      : book.category,
                  cover_url:
                    book.cover_url ||
                    (typeof book.cover_image === 'string' &&
                    (book.cover_image.startsWith('https://') ||
                      book.cover_image.startsWith('http://'))
                      ? book.cover_image
                      : null),
                };

                return (
                  <div key={book.id} className="space-y-2">
                    <BookCard book={normalizedBook} />

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                      <p className="text-xs font-semibold text-blue-700 mb-1">
                        Mengapa buku ini direkomendasikan?
                      </p>
                      <p className="text-sm text-slate-700">
                        {book.reason}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 bg-slate-50 border border-slate-200 rounded-xl">
              <h3 className="font-semibold text-slate-700">
                Belum ada buku yang cocok
              </h3>
              <p className="text-sm text-slate-500 mt-2">
                Coba jelaskan kebutuhan membaca Anda dengan kata-kata berbeda.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Tampilan awal */}
      {!loading && !hasSearched && !error && (
        <div className="text-center py-8">
          <p className="text-sm text-slate-500">
            Rekomendasi buku akan muncul di sini setelah Anda mengirimkan
            kebutuhan membaca.
          </p>
        </div>
      )}
    </div>
  );
}
