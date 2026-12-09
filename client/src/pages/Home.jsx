import { useEffect, useState } from 'react';
import API from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await API.get('/products', {
          params: { category, search },
        });
        setProducts(data);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [category, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Wooden Hero Banner */}
      <div className="wood-banner rounded-3xl p-8 sm:p-11 text-amber-50 mb-8 shadow-md border border-amber-900/20">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-200/15 text-amber-200 border border-amber-200/25 mb-3">
          Handcrafted Comfort • Flexible Monthly Plans
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Furnish Your Home Without Buying
        </h1>
        <p className="mt-2.5 text-amber-100/90 max-w-2xl text-sm sm:text-base">
          Warm wooden furniture and essential home appliances on easy 3, 6, and 12-month rental plans—with doorstep delivery and free maintenance.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-7">
        <div className="flex gap-2">
          {['All', 'Furniture', 'Appliances'].map((cat) => (
            <button
              key={cat}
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

        <input
          type="text"
          placeholder="Search wooden bed, sofa, fridge..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 px-4 py-2 rounded-xl border border-amber-900/20 bg-[#FFFDF9] text-sm text-[#2C1E16] placeholder-[#9C826B] focus:outline-none focus:ring-2 focus:ring-[#B45309]"
        />
      </div>

      {/* Product Grid */}
      {loading ? (
        <p className="text-center text-[#7C5E46] py-12">Loading catalog...</p>
      ) : products.length === 0 ? (
        <p className="text-center text-[#7C5E46] py-12">No products found.</p>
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