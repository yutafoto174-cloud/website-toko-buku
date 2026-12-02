
import { useState } from 'react';

import useBooks from '../../hooks/useBooks';
import useCart from '../../hooks/useCart';
import { useBookContext } from '../../hooks/useBookContext';

import BookGrid from '../../components/books/BookGrid';
import BookSearch from '../../components/books/BookSearch';
import BookFilter from '../../components/books/BookFilter';
import Pagination from '../../components/common/Pagination';
import Loading from '../../components/common/Loading';

/**
 * Halaman katalog buku publik (route "/catalog").
 * Mengelola pencarian, filter kategori (dari BookContext), dan paginasi lewat hook useBooks.
 */
export default function Catalog() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  const {
    books,
    meta,
    loading,
    error,
    setParams,
  } = useBooks();

  const { categories } = useBookContext();
  const { addToCart } = useCart();

  // Memicu pencarian buku ke API dan mereset halaman ke 1
  const handleSearch = (query) => {
    setSearch(query);
    setPage(1);

    setParams({
      search: query,
      category_id: selectedCategory,
      page: 1,
    });
  };

  // Mengubah filter kategori dan memuat ulang daftar buku dari halaman 1
  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);

    setParams({
      search,
      category_id: catId,
      page: 1,
    });
  };

  // Memuat daftar buku untuk halaman paginasi berikutnya
  const handlePageChange = (nextPage) => {
    setPage(nextPage);

    setParams({
      search,
      category_id: selectedCategory,
      page: nextPage,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">
          Katalog Buku
        </h1>

        <BookSearch
          value={search}
          onChange={setSearch}
          onSubmit={handleSearch}
        />
      </div>

      <BookFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategoryChange}
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <BookGrid
          books={books}
          onAddToCart={addToCart}
        />
      )}

      {!loading && !error && (
        <Pagination
          currentPage={page}
          totalPages={meta?.last_page ?? 1}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
