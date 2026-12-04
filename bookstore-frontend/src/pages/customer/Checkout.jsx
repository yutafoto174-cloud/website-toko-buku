
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import checkoutService from '../../services/checkoutService';
import CheckoutForm from '../../components/checkout/CheckoutForm';
import OrderSummary from '../../components/checkout/OrderSummary';
import Loading from '../../components/common/Loading';

/**
 * Halaman checkout pelanggan (route "/customer/checkout").
 * Memproses Selective Checkout: hanya mengirim ID item keranjang terpilih, lalu menyegarkan keranjang
 * agar item yang tidak dipilih tetap tersimpan di keranjang.
 */
export default function Checkout() {
  const {
    selectedItems,
    selectedTotalPrice,
    loading,
    clearSelection,
    fetchCart,
  } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (loading) {
    return <Loading />;
  }

  // Cegah checkout jika pengguna langsung membuka /customer/checkout tanpa memilih buku
  if (selectedItems.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-4">
          <p className="text-slate-600">
            Belum ada buku yang dipilih untuk checkout. Silakan pilih buku di keranjang terlebih dahulu.
          </p>
          <Link
            to="/customer/cart"
            className="inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            Kembali ke Keranjang
          </Link>
        </div>
      </div>
    );
  }

  // Memproses pembuatan pesanan hanya untuk item terpilih, lalu menyegarkan sisa keranjang
  const handleCheckout = async (formData) => {
    setSubmitting(true);
    setError('');

    try {
      // Kirim alamat + daftar cart_item_ids yang dipilih; backend menghitung harga & stok aktual
      const result = await checkoutService.processCheckout({
        ...formData,
        cart_item_ids: selectedItems.map((item) => item.id),
      });

      // Kosongkan pilihan & segarkan keranjang agar item yang tidak dibeli tetap tampil
      clearSelection();
      await fetchCart();

      const orderId = result.order?.id || result.id;

      navigate(
        orderId
          ? `/customer/payment/${orderId}`
          : '/customer/orders'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal memproses checkout.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        Checkout
      </h1>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CheckoutForm
            onSubmit={handleCheckout}
            submitting={submitting}
          />
        </div>

        <OrderSummary
          items={selectedItems}
          totalPrice={selectedTotalPrice}
        />
      </div>
    </div>
  );
}
