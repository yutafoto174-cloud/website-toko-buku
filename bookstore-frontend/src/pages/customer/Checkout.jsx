
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import checkoutService from '../../services/checkoutService';
import CheckoutForm from '../../components/checkout/CheckoutForm';
import OrderSummary from '../../components/checkout/OrderSummary';

/**
 * Halaman checkout pelanggan (route "/checkout").
 * Mengirim data alamat ke checkoutService.processCheckout lalu mengosongkan keranjang di CartContext.
 */
export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Memproses pembuatan pesanan di backend, mengosongkan keranjang, lalu redirect ke halaman bayar
  const handleCheckout = async (formData) => {
    setSubmitting(true);
    setError('');

    try {
      // Kirim data alamat saja.
      // Daftar buku diambil oleh backend dari keranjang pengguna.
      const result = await checkoutService.processCheckout(formData);

      await clearCart();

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
          items={items}
          totalPrice={totalPrice}
        />
      </div>
    </div>
  );
}
