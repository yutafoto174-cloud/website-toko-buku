
/**
 * Komponen dialog modal reusable dengan overlay dan tombol tutup.
 * @param {boolean} isOpen - Menentukan visibilitas modal.
 * @param {string} title - Judul header modal.
 * @param {Function} onClose - Callback saat tombol tutup diklik.
 */
export default function Modal({ isOpen, title, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col">

        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 shrink-0">
          <h3 className="font-semibold text-slate-800">{title}</h3>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Konten Modal */}
        <div className="p-5 overflow-y-auto min-h-0">
          {children}
        </div>

      </div>
    </div>
  );
}

// Modal.jsx adalah komponen React yang menampilkan dialog modal dengan overlay gelap di belakangnya. Modal ini dapat digunakan untuk menampilkan formulir, konfirmasi, atau konten lainnya. Modal memiliki header dengan judul dan tombol tutup, serta area konten yang dapat diisi dengan elemen anak (children).