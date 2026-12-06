
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import toast from 'react-hot-toast';

import cartService from '../services/cartService';
import { AuthContext } from './AuthContext';

/**
 * Context global untuk manajemen keranjang belanja pelanggan.
 * Terhubung ke cartService dan AuthContext; diakses melalui hook useCart.
 */
export const CartContext = createContext(null);

/**
 * Provider keranjang belanja yang otomatis aktif hanya untuk pengguna berperan 'customer'.
 */
export function CartProvider({ children }) {
  const { user, loading: authLoading } = useContext(AuthContext);

  const queryClient = useQueryClient();

  const isCustomer = user?.role === 'customer';

  // Query isi keranjang dari server (aktif jika autentikasi selesai & role customer)
  const cartQuery = useQuery({
    queryKey: ['cart', user?.id],

    queryFn: async () => {
      const response = await cartService.getCart();

      return Array.isArray(response?.items)
        ? response.items
        : [];
    },

    enabled: !authLoading && isCustomer,
  });

  const items = useMemo(
    () => (isCustomer ? cartQuery.data || [] : []),
    [isCustomer, cartQuery.data]
  );

  // Kunci sessionStorage per user agar pilihan checkbox tetap aman saat pindah ke /customer/checkout
  const selectionStorageKey = user?.id
    ? `pustakaku_cart_selected_${user.id}`
    : null;

  // State ID item yang dipilih untuk Selective Checkout (terpisah dari data asli `items`)
  const [selectedItemIds, setSelectedItemIds] = useState([]);

  // Muat ulang pilihan tersimpan ketika user login berubah
  useEffect(() => {
    if (!selectionStorageKey) {
      setSelectedItemIds([]);
      return;
    }

    try {
      const saved = sessionStorage.getItem(selectionStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      setSelectedItemIds(Array.isArray(parsed) ? parsed : []);
    } catch {
      setSelectedItemIds([]);
    }
  }, [selectionStorageKey]);

  // Bersihkan ID pilihan yang sudah tidak ada di daftar keranjang terbaru
  useEffect(() => {
    if (!isCustomer || cartQuery.isLoading) return;

    const validIds = new Set(items.map((item) => item.id));
    setSelectedItemIds((prev) => {
      const filtered = prev.filter((id) => validIds.has(id));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [isCustomer, cartQuery.isLoading, items]);

  // Simpan pilihan ke sessionStorage setiap kali berubah
  useEffect(() => {
    if (!selectionStorageKey) return;

    try {
      sessionStorage.setItem(
        selectionStorageKey,
        JSON.stringify(selectedItemIds)
      );
    } catch {
      // Abaikan jika sessionStorage penuh atau diblokir browser
    }
  }, [selectionStorageKey, selectedItemIds]);

  const loading =
    authLoading || (isCustomer && cartQuery.isLoading);

  // Memuat ulang data keranjang
  const fetchCart = useCallback(async () => {
    if (!isCustomer) return false;

    await queryClient.invalidateQueries({
      queryKey: ['cart', user?.id],
    });

    return true;
  }, [isCustomer, queryClient, user?.id]);

  // Menambahkan buku ke keranjang dengan Optimistic Update agar UI & badge Navbar langsung berubah instan (0 ms)
  const addToCart = useCallback(async (book, quantity = 1) => {
    if (!isCustomer) {
      toast.error('Silakan login sebagai pelanggan terlebih dahulu.');
      return false;
    }

    if (!book?.id) {
      toast.error('Data buku tidak valid.');
      return false;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error('Jumlah buku tidak valid.');
      return false;
    }

    const cartKey = ['cart', user?.id];
    // Simpan snapshot cache lama untuk rollback jika request ke server gagal
    const previousItems = queryClient.getQueryData(cartKey) || [];
    const tempId = -Date.now();

    // Perbarui cache secara optimistik tanpa menunggu respons server
    queryClient.setQueryData(cartKey, (old = []) => {
      const existingIndex = old.findIndex((item) => Number(item.book_id) === Number(book.id));
      if (existingIndex !== -1) {
        return old.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: Number(item.quantity || 0) + quantity }
            : item
        );
      }

      return [
        ...old,
        {
          id: tempId,
          book_id: book.id,
          quantity,
          book,
        },
      ];
    });

    try {
      const response = await cartService.addItem(book.id, quantity);

      // Ganti data sementara dengan item asli dari server tanpa perlu refetch GET /api/cart
      if (response?.item) {
        queryClient.setQueryData(cartKey, (old = []) => {
          const withoutTemp = old.filter((item) => item.id !== tempId);
          const exists = withoutTemp.some((item) => item.id === response.item.id);
          return exists
            ? withoutTemp.map((item) => (item.id === response.item.id ? response.item : item))
            : [...withoutTemp, response.item];
        });
      } else {
        fetchCart();
      }

      toast.success('Buku berhasil ditambahkan ke keranjang.');
      return true;
    } catch (error) {
      console.error('Gagal menambahkan buku:', error);
      // Kembalikan cache ke kondisi semula jika server menolak (misal stok habis)
      queryClient.setQueryData(cartKey, previousItems);

      toast.error(
        error.response?.data?.message ||
        'Gagal menambahkan buku ke keranjang.'
      );

      return false;
    }
  }, [isCustomer, fetchCart, queryClient, user?.id]);

  // Mengubah jumlah buku dengan Optimistic Update agar angka & subtotal langsung berubah tanpa menunggu refetch
  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error('Jumlah buku minimal satu.');
      return false;
    }

    const cartKey = ['cart', user?.id];
    const previousItems = queryClient.getQueryData(cartKey) || [];

    // Update jumlah di cache terlebih dahulu agar UI terasa instan
    queryClient.setQueryData(cartKey, (old = []) =>
      old.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );

    try {
      const response = await cartService.updateQuantity(itemId, quantity);

      // Sinkronkan item dari respons server tanpa perlu GET /api/cart ulang
      if (response?.item) {
        queryClient.setQueryData(cartKey, (old = []) =>
          old.map((item) => (item.id === itemId ? response.item : item))
        );
      }

      return true;
    } catch (error) {
      console.error('Gagal memperbarui jumlah:', error);
      // Rollback ke jumlah sebelumnya jika validasi stok di server gagal
      queryClient.setQueryData(cartKey, previousItems);

      toast.error(
        error.response?.data?.message ||
        'Gagal memperbarui jumlah buku.'
      );

      return false;
    }
  }, [queryClient, user?.id]);

  // Menghapus buku dari keranjang secara optimistik tanpa menunggu refetch GET /api/cart
  const removeFromCart = useCallback(async (itemId) => {
    const cartKey = ['cart', user?.id];
    const previousItems = queryClient.getQueryData(cartKey) || [];

    // Hapus item dari cache secara langsung agar langsung hilang dari layar
    queryClient.setQueryData(cartKey, (old = []) =>
      old.filter((item) => item.id !== itemId)
    );

    try {
      await cartService.removeItem(itemId);
      toast.success('Buku berhasil dihapus dari keranjang.');
      return true;
    } catch (error) {
      console.error('Gagal menghapus item:', error);
      // Rollback jika penghapusan di server gagal
      queryClient.setQueryData(cartKey, previousItems);

      toast.error(
        error.response?.data?.message ||
        'Gagal menghapus buku dari keranjang.'
      );

      return false;
    }
  }, [queryClient, user?.id]);

  // Mengosongkan keranjang
  const clearCart = useCallback(async () => {
    try {
      await cartService.clear();

      queryClient.setQueryData(
        ['cart', user?.id],
        []
      );

      return true;
    } catch (error) {
      console.error('Gagal mengosongkan keranjang:', error);

      toast.error(
        error.response?.data?.message ||
        'Gagal mengosongkan keranjang.'
      );

      return false;
    }
  }, [queryClient, user?.id]);

  // Menghitung jumlah seluruh item
  const totalItems = useMemo(
    () => items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    ),
    [items]
  );

  // Menghitung total harga keranjang
  const totalPrice = useMemo(
    () => items.reduce((total, item) => {
      const price = Number(
        item.book?.price ?? item.price ?? 0
      );

      return total + price * Number(item.quantity || 0);
    }, 0),
    [items]
  );

  // Toggle pilihan satu item keranjang
  const toggleSelectItem = useCallback((itemId) => {
    setSelectedItemIds((prev) => (
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    ));
  }, []);

  // Toggle pilih semua / batalkan semua item keranjang
  const toggleSelectAll = useCallback(() => {
    setSelectedItemIds((prev) => (
      items.length > 0 && prev.length === items.length
        ? []
        : items.map((item) => item.id)
    ));
  }, [items]);

  // Mengosongkan daftar pilihan setelah checkout berhasil
  const clearSelection = useCallback(() => {
    setSelectedItemIds([]);
  }, []);

  // Daftar item yang sedang dicentang untuk Selective Checkout
  const selectedItems = useMemo(() => {
    const selectedSet = new Set(selectedItemIds);
    return items.filter((item) => selectedSet.has(item.id));
  }, [items, selectedItemIds]);

  // Total quantity hanya untuk item yang dicentang
  const selectedTotalItems = useMemo(
    () => selectedItems.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    ),
    [selectedItems]
  );

  // Total harga hanya untuk item yang dicentang
  const selectedTotalPrice = useMemo(
    () => selectedItems.reduce((total, item) => {
      const price = Number(
        item.book?.price ?? item.price ?? 0
      );

      return total + price * Number(item.quantity || 0);
    }, 0),
    [selectedItems]
  );

  const isAllSelected = items.length > 0 && selectedItems.length === items.length;
  const isIndeterminate = selectedItems.length > 0 && selectedItems.length < items.length;

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        totalItems,
        totalPrice,
        selectedItemIds,
        selectedItems,
        selectedTotalItems,
        selectedTotalPrice,
        isAllSelected,
        isIndeterminate,
        toggleSelectItem,
        toggleSelectAll,
        clearSelection,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

/**Alur C — Saat Pelanggan Klik "+ Keranjang" (BookCard -> CartContext -> Navbar)
User klik + Keranjang di BookCard.jsx.
Memanggil addToCart(book) di CartContext.jsx.
CartContext mengirim POST /api/cart via cartService.addItem, lalu memanggil fetchCart() (invalidateQueries(['cart', user?.id])).
React Query otomatis mengambil ulang GET /api/cart, totalItems terhitung ulang lewat useMemo, dan tulisan Keranjang (0) di Navbar.jsx langsung berubah menjadi Keranjang (1). */


/**Di Frontend (CartContext.jsx & cartService.js):
Saat Anda klik + Keranjang, React mengecek apakah Anda login sebagai customer, lalu mengirim POST /api/cart berisi book_id dan quantity.
Di Backend (CartController -> CartService.php):
Laravel mengecek apakah bukunya aktif dan stoknya cukup, lalu menyimpan item ke tabel cart_items di database.
(Jadi kalau Anda login di browser/HP lain, isi keranjangnya tetap ada karena tersimpan di database).
Kembali ke Frontend:
CartContext meminta ulang data dari GET /api/cart agar angka di ikon Keranjang pada Navbar langsung bertambah. */