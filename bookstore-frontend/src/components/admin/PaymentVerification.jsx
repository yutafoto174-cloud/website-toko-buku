import { useState } from 'react';
import PaymentStatus from '../payment/PaymentStatus';
import Modal from '../common/Modal';
import formatCurrency from '../../utils/formatCurrency';

/**
 * Daftar kartu pembayaran menunggu verifikasi admin (digunakan oleh VerifyPayments).
 * Mendukung preview bukti transfer dalam Modal dan memanggil onVerify(id, status).
 */
export default function PaymentVerification({ payments = [], onVerify }) {
  // Menyimpan data pembayaran yang bukti transfernya sedang diperbesar di Modal
  const [selectedProof, setSelectedProof] = useState(null);
  // Mencatat ID pembayaran yang gambarnya gagal dimuat agar tampil fallback rapi
  const [brokenProofIds, setBrokenProofIds] = useState({});

  const markProofBroken = (paymentId) => {
    setBrokenProofIds((prev) => ({ ...prev, [paymentId]: true }));
  };

  if (payments.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Tidak ada pembayaran yang perlu diverifikasi.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {payments.map((payment) => (
        <div
          key={payment.id}
          className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-4">
            {payment.proof_url && !brokenProofIds[payment.id] ? (
              <button
                type="button"
                onClick={() => setSelectedProof(payment)}
                className="shrink-0 group relative rounded-lg overflow-hidden border border-slate-200 hover:border-blue-500 transition"
                title="Klik untuk perbesar bukti pembayaran"
              >
                <img
                  src={payment.proof_url}
                  alt={`Bukti pembayaran pesanan #${payment.order_id}`}
                  onError={() => markProofBroken(payment.id)}
                  className="w-20 h-20 object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] py-0.5 text-center">
                  Perbesar
                </span>
              </button>
            ) : (
              <div className="w-20 h-20 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-400 text-center p-2 shrink-0">
                {payment.proof_url ? 'Gambar tidak tersedia' : 'Belum ada bukti'}
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-800">Pesanan #{payment.order_id}</p>
              <p className="text-sm text-slate-600">
                Total: {formatCurrency(payment.amount)} &bull; Metode: {payment.method}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <PaymentStatus status={payment.status} />
                {payment.proof_url && (
                  <button
                    type="button"
                    onClick={() => setSelectedProof(payment)}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Lihat Bukti Pembayaran
                  </button>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            <button
              type="button"
              onClick={() => onVerify?.(payment.id, 'verified')}
              className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700"
            >
              Terima
            </button>
            <button
              type="button"
              onClick={() => onVerify?.(payment.id, 'rejected')}
              className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
            >
              Tolak
            </button>
          </div>
        </div>
      ))}

      <Modal
        isOpen={Boolean(selectedProof)}
        title={`Bukti Pembayaran Pesanan #${selectedProof?.order_id || ''}`}
        onClose={() => setSelectedProof(null)}
      >
        {selectedProof && (
          <div className="space-y-4">
            <img
              src={selectedProof.proof_url}
              alt={`Bukti pembayaran pesanan #${selectedProof.order_id}`}
              className="w-full max-h-[70vh] object-contain rounded-lg border border-slate-200 bg-slate-50"
            />
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>
                Total: <strong className="text-slate-900">{formatCurrency(selectedProof.amount)}</strong> &bull; Metode:{' '}
                <strong className="uppercase">{selectedProof.method}</strong>
              </span>
              <a
                href={selectedProof.proof_url}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline text-xs font-medium"
              >
                Buka di Tab Baru
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
