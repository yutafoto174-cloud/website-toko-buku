import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';

export default function CustomerLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <div className="flex-1 container mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
        <Sidebar />
        <main className="flex-1 bg-white rounded-xl border border-slate-200 p-6">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}
