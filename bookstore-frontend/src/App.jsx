
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/common/ProtectedRoute';

import Home from './pages/public/Home';
import Catalog from './pages/public/Catalog';
import BookDetail from './pages/public/BookDetail';
import NotFound from './pages/public/NotFound';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import CustomerDashboard from './pages/customer/CustomerDashboard';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Payment from './pages/customer/Payment';
import MyOrders from './pages/customer/MyOrders';
import OrderDetail from './pages/customer/OrderDetail';
import Profile from './pages/customer/Profile';
import AIRecommendation from './pages/customer/AIRecommendation';

import Dashboard from './pages/admin/Dashboard';
import ManageBooks from './pages/admin/ManageBooks';
import ManageCategories from './pages/admin/ManageCategories';
import ManageStock from './pages/admin/ManageStock';
import ManageOrders from './pages/admin/ManageOrders';
import VerifyPayments from './pages/admin/VerifyPayments';
import SalesReport from './pages/admin/SalesReport';

/**
 * Komponen root aplikasi yang mengatur routing publik, pelanggan, dan admin.
 * Membungkus rute dengan AuthProvider, CartProvider, serta ProtectedRoute untuk otorisasi peran.
 */
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              {/* Rute publik Rekomendasi AI agar bisa diakses langsung dari Beranda & Navbar tanpa wajib login */}
              <Route path="/ai-recommendations" element={<AIRecommendation />} />
              {/* Menggunakan parameter :slug agar URL detail buku deskriptif (/books/1-clean-code) */}
              <Route path="/books/:slug" element={<BookDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              {/* Halaman fallback 404 jika pengguna membuka URL yang tidak terdaftar */}
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['customer', 'admin']} />}>
              <Route path="/customer" element={<CustomerLayout />}>
                <Route index element={<CustomerDashboard />} />

                {/* Halaman rekomendasi buku menggunakan AI Gemini */}
                <Route path="ai-recommendations" element={<AIRecommendation />} />

                <Route path="checkout" element={<Checkout />} />
                <Route path="payment/:orderId" element={<Payment />} />
                <Route path="orders" element={<MyOrders />} />
                <Route path="orders/:id" element={<OrderDetail />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="books" element={<ManageBooks />} />
                <Route path="categories" element={<ManageCategories />} />
                <Route path="stock" element={<ManageStock />} />
                <Route path="orders" element={<ManageOrders />} />
                <Route path="payments" element={<VerifyPayments />} />
                <Route path="reports" element={<SalesReport />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}


/**App.jsx adalah komponen root aplikasi React yang mengatur routing untuk halaman publik, pelanggan, dan admin. Menggunakan React Router v6 untuk mendefinisikan rute dan melindungi rute tertentu dengan ProtectedRoute berdasarkan peran pengguna (customer atau admin). Membungkus seluruh aplikasi dengan AuthProvider untuk manajemen autentikasi dan CartProvider untuk manajemen keranjang belanja.*/
