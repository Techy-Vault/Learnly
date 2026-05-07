import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../ui/Logo';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-cream/80 backdrop-blur-md border-b border-border'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/">
              <Logo className="h-7 w-auto" />
            </Link>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center justify-center flex-1 space-x-8">
            <a href="#features" className="text-body hover:text-green transition-colors font-medium">Features</a>
            <a href="#testimonials" className="text-body hover:text-green transition-colors font-medium">Stories</a>
            <a href="#pricing" className="text-body hover:text-green transition-colors font-medium">Pricing</a>
          </div>

          {/* Desktop CTAs */}
          <div className="hidden md:flex items-center space-x-4 flex-shrink-0">
            <Link
              to="/login"
              className="text-body hover:text-green transition-colors font-medium px-4 py-2"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              className="bg-green text-white px-5 py-2.5 rounded-lg hover:bg-green-dark transition-colors font-medium shadow-sm hover:shadow-md"
            >
              Start for free
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-near-black hover:text-green focus:outline-none p-2"
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-cream flex flex-col pt-12 px-6 pb-6 overflow-y-auto md:hidden">
          <div className="flex flex-col space-y-8 text-2xl font-serif text-near-black">
            <a 
              href="#features" 
              onClick={() => setMobileMenuOpen(false)}
              className="border-b border-border/50 pb-4"
            >
              Features
            </a>
            <a 
              href="#testimonials" 
              onClick={() => setMobileMenuOpen(false)}
              className="border-b border-border/50 pb-4"
            >
              Stories
            </a>
            <a 
              href="#pricing" 
              onClick={() => setMobileMenuOpen(false)}
              className="border-b border-border/50 pb-4"
            >
              Pricing
            </a>
          </div>
          <div className="mt-12 flex flex-col space-y-4">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center text-body border border-border rounded-lg py-4 font-medium"
            >
              Log in
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="text-center bg-green text-white rounded-lg py-4 font-medium"
            >
              Start for free
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
