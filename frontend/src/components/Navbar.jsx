import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="sticky top-0 z-50 bg-[#FFFDF9]/95 backdrop-blur border-b border-amber-900/15 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#5D3A1A] text-amber-100 flex items-center justify-center text-base shadow-xs">
            🪑
          </span>
          <span className="text-[#5D3A1A]">
            Rent<span className="text-[#B45309]">Ease</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-[#4A3525]">
          <Link to="/" className="hover:text-[#B45309] transition">
            Catalog
          </Link>

          {user && (
            <Link to="/rentals" className="hover:text-[#B45309] transition">
              My Rentals
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="px-3 py-1 rounded-full bg-amber-100 text-[#6F4E37] border border-amber-300 hover:bg-amber-200 transition"
            >
              Admin Panel
            </Link>
          )}

          <Link
            to="/cart"
            className="relative px-3.5 py-1.5 rounded-xl bg-[#F3ECE1] text-[#3E2723] hover:bg-[#E7DCCB] transition"
          >
            Cart
            {totalItems > 0 && (
              <span className="ml-1.5 px-2 py-0.5 text-xs font-semibold rounded-full bg-[#B45309] text-white">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-[#7C5E46] whitespace-nowrap">
                Hi, {user.name?.split(' ')[0] || 'User'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-xl bg-[#5D3A1A] text-amber-50 hover:bg-[#462B13] transition"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Quick Cart + Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            to="/cart"
            onClick={closeMenu}
            className="px-3 py-1.5 rounded-xl bg-[#F3ECE1] text-[#3E2723] text-xs font-semibold flex items-center gap-1.5"
          >
            <span>Cart</span>
            {totalItems > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-[#B45309] text-white">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle Menu"
            className="w-9 h-9 rounded-xl border border-amber-900/20 bg-[#F6EFE6] text-[#3E2723] flex items-center justify-center text-base font-semibold cursor-pointer"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#FFFDF9] border-t border-amber-900/15 px-4 py-4 space-y-3 text-sm font-medium text-[#4A3525]">
          <Link
            to="/"
            onClick={closeMenu}
            className="block py-1.5 hover:text-[#B45309] transition"
          >
            Catalog
          </Link>

          {user && (
            <Link
              to="/rentals"
              onClick={closeMenu}
              className="block py-1.5 hover:text-[#B45309] transition"
            >
              My Rentals
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              onClick={closeMenu}
              className="inline-block px-3 py-1 rounded-full bg-amber-100 text-[#6F4E37] border border-amber-300"
            >
              Admin Panel
            </Link>
          )}

          <div className="pt-2 border-t border-amber-900/10 flex items-center justify-between gap-3">
            {user ? (
              <>
                <span className="text-xs text-[#7C5E46] truncate">
                  Signed in as {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="w-full text-center py-2 rounded-xl bg-[#5D3A1A] text-amber-50 text-xs font-semibold"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}