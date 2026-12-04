
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import useCart from '../../hooks/useCart';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import Loading from '../../components/common/Loading';

/**
 * Halaman keranjang belanja pelanggan (route "/cart").
 * Mendukung Selective Checkout: pilih satu/beberapa buku, Pilih Semua, dan hitung total dinamis.
 */
export default function Cart() {
  const {
    items,
    loading,
    selectedItemIds,
    selectedItems,
    selectedTotalItems,
    selectedTotalPrice,
    isAllSelected,
    isIndeterminate,
    toggleSelectItem,
    toggleSelectAll,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const selectAllRef = useRef(null);

  // Atur status indeterminate pada checkbox "Pilih Semua" saat hanya sebagian buku yang dipilih
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Keranjang Belanja
      </h1>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-4">
          <p className="text-slate-500">
            Keranjang belanja Anda masih kosong.
          </p>

          <Link
            to="/catalog"
            className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
          >
            Lihat Katalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            {/* Bar Pilih Semua di atas daftar item keranjang */}
            <div className="flex items-center justify-between px-4 py-3 bg-white rounded-xl border border-slate-200">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-slate-800">
                  Pilih Semua
                </span>
              </label>
              <span className="text-xs text-slate-500">
                {selectedItems.length} dari {items.length} buku dipilih
              </span>
            </div>

            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                selected={selectedItemIds.includes(item.id)}
                onToggleSelect={toggleSelectItem}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          <CartSummary
            totalItems={selectedTotalItems}
            totalPrice={selectedTotalPrice}
            selectedCount={selectedItems.length}
          />
        </div>
      )}
    </div>
  );
}
