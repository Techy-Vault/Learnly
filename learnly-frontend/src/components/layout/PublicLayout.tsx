import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Logo } from '../ui/Logo';

export function PublicLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-cream selection:bg-green/20 selection:text-near-black">
      <Navbar />
      <main className="flex-grow pt-20">
        <Outlet />
      </main>
      <footer className="bg-dark text-white/60 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Logo textColor="text-white" className="h-7 w-auto mb-4" />
            <p className="text-sm">Learn further with your personalized AI companion.</p>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">About</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <p className="text-sm">Built with passion in India</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
