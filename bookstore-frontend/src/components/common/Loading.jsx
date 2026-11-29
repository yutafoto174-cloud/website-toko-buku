export default function Loading({ text = 'Memuat data...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-500 gap-3">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="text-sm">{text}</p>
    </div>
  );
}
