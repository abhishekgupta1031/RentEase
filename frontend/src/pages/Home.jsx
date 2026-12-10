import { useCallback, useEffect, useState } from 'react';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await API.get('/products', {
        params: { category, search: debouncedSearch },
      });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load catalog right now. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [category, debouncedSearch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleResetFilters = () => {
    setCategory('All');
    setSearch('');
    setDebouncedSearch('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Wooden Hero Banner */}
      <div className="wood-banner rounded-3xl p-7 sm:p-11 text-amber-50 mb-8 shadow-md border border-amber-900/20">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-200/15 text-amber-200 border border-amber-200/25 mb-3">
          Handcrafted Comfort • Flexible Monthly Plans
        </span>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          Furnish Your Home Without Buying
        </h1>
        <p className="mt-2.5 text-amber-100/90 max-w-2xl text-sm sm:text-base">
          Warm wooden furniture and essential home appliances on easy 3, 6, and 12-month rental plans—with doorstep delivery and free maintenance.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center mb-7">
        <div className="flex flex-wrap gap-2">
          {['All', 'Furniture', 'Appliances'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                category === cat
                  ? 'bg-[#5D3A1A] text-amber-50 shadow-xs'
                  : 'bg-[#FFFDF9] text-[#5D3A1A] border border-amber-900/15 hover:bg-[#F3ECE1]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!loading && !error && (
            <span className="hidden md:inline text-xs font-medium text-[#7C5E46]">
              {products.length} {products.length === 1 ? 'item' : 'items'}
            </span>
          )}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Search wooden bed, sofa, fridge..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 pr-9 rounded-xl border border-amber-900/20 bg-[#FFFDF9] text-sm text-[#2C1E16] placeholder-[#9C826B] focus:outline-none focus:ring-2 focus:ring-[#B45309]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#7C5E46] hover:text-[#2C1E16] cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid / States */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 overflow-hidden animate-pulse"
            >
              <div className="h-48 sm:h-52 bg-[#EFE6D8]" />
              <div className="p-5 space-y-3">
                <div className="h-5 bg-[#EFE6D8] rounded-md w-3/4" />
                <div className="h-4 bg-[#F6EFE6] rounded-md w-full" />
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="h-7 bg-[#F6EFE6] rounded-lg" />
                  <div className="h-7 bg-[#F6EFE6] rounded-lg" />
                  <div className="h-7 bg-[#F6EFE6] rounded-lg" />
                </div>
                <div className="h-10 bg-[#EFE6D8] rounded-xl mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-[#FFFDF9] rounded-2xl border border-rose-200 p-8 text-center max-w-md mx-auto my-8">
          <p className="text-base font-semibold text-rose-800">Catalog Unavailable</p>
          <p className="text-sm text-[#6E5644] mt-1">{error}</p>
          <button
            type="button"
            onClick={fetchProducts}
            className="mt-4 px-5 py-2 rounded-xl bg-[#5D3A1A] text-amber-50 text-sm font-semibold hover:bg-[#462B13] transition cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 p-10 text-center max-w-md mx-auto my-8">
          <p className="text-base font-semibold text-[#2C1E16]">No matching items found</p>
          <p className="text-sm text-[#6E5644] mt-1">
            Try another keyword or clear your active filters to view all furniture and appliances.
          </p>
          {(category !== 'All' || search) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 px-5 py-2 rounded-xl bg-[#B45309] text-white text-sm font-semibold hover:bg-[#92400E] transition cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}