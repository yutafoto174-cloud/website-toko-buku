import { useState, useEffect } from 'react';
import useBooks from '../../hooks/useBooks';
import useCart from '../../hooks/useCart';
import categoryService from '../../services/categoryService';
import BookGrid from '../../components/books/BookGrid';
import BookSearch from '../../components/books/BookSearch';
import BookFilter from '../../components/books/BookFilter';
import Pagination from '../../components/common/Pagination';
import Loading from '../../components/common/Loading';

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);

  const { books, meta, loading, setParams } = useBooks();
  const { addToCart } = useCart();

  useEffect(() => {
    categoryService
      .getAll()
      .then((data) => setCategories(Array.isArray(data) ? data : data.data || []))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = (query) => {
    setPage(1);
    setParams({ search: query, category_id: selectedCategory, page: 1 });
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
    setParams({ search, category_id: catId, page: 1 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Katalog Buku</h1>
        <BookSearch value={search} onChange={setSearch} onSubmit={handleSearch} />
      </div>

      <BookFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategoryChange}
      />

      {loading ? <Loading /> : <BookGrid books={books} onAddToCart={addToCart} />}

      <Pagination
        currentPage={page}
        totalPages={meta.last_page || 1}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          setParams({ search, category_id: selectedCategory, page: nextPage });
        }}
      />
    </div>
  );
}
