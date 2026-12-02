
import { Link } from 'react-router-dom';

import useCart from '../../hooks/useCart';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import Loading from '../../components/common/Loading';

/**
 * Halaman keranjang belanja pelanggan (route "/cart").
 * Terhubung ke CartContext (via useCart) untuk ubah jumlah, hapus item, dan ringkasan harga.
 */
export default function Cart() {
  const {
    items,
    loading,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
  } = useCart();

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
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))}
          </div>

          <CartSummary
            totalItems={totalItems}
            totalPrice={totalPrice}
          />
        </div>
      )}
    </div>
  );
}
