import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const monthlyTotal = cartItems.reduce(
    (sum, item) => sum + item.monthlyRent * item.quantity,
    0
  );
  const depositTotal = cartItems.reduce(
    (sum, item) => sum + item.securityDeposit * item.quantity,
    0
  );
  const payableNow = monthlyTotal + depositTotal;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    const trimmedAddress = deliveryAddress.trim();
    if (!deliveryDate || deliveryDate < todayStr) {
      setError('Please select today or a future delivery date.');
      return;
    }
    if (trimmedAddress.length < 10) {
      setError('Please enter a complete delivery address (at least 10 characters).');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const itemsPayload = cartItems.map((item) => ({
        productId: item.productId,
        tenureMonths: item.tenureMonths,
        monthlyRent: item.monthlyRent,
        securityDeposit: item.securityDeposit,
        quantity: item.quantity,
      }));

      await API.post('/orders', {
        items: itemsPayload,
        deliveryDate,
        deliveryAddress: trimmedAddress,
      });

      clearCart();
      navigate('/rentals');
    } catch (err) {
      setError(err.response?.data?.message || 'Order failed');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-[#2c1e16]">Your Rental Cart is Empty</h2>
        <p className="text-[#5c4535] mt-2">Browse furniture and appliances to start renting.</p>
        <Link
          to="/"
          className="inline-block mt-6 px-6 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        <h2 className="text-2xl font-bold text-[#2c1e16]">Rental Cart ({cartItems.length})</h2>
        {cartItems.map((item) => {
          const maxStock = Math.max(1, Number(item.maxStock ?? item.quantity));
          const atMaxStock = item.quantity >= maxStock;

          return (
            <div
              key={`${item.productId}-${item.tenureMonths}`}
              className="bg-[#fffdf9] p-4 rounded-2xl border border-amber-900/15 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image || 'https://placehold.co/100x100?text=Item'}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-[#efe6d8]"
                />
                <div>
                  <h3 className="font-semibold text-[#2c1e16]">{item.name}</h3>
                  <p className="text-xs text-[#5c4535] mt-0.5">
                    Tenure: <span className="font-medium text-[#2c1e16]">{item.tenureMonths} Months</span> • Stock Left: {maxStock}
                  </p>
                  <p className="text-sm font-semibold text-amber-800 mt-1">
                    ₹{item.monthlyRent * item.quantity}/mo + ₹{item.securityDeposit * item.quantity} deposit
                  </p>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 mt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.tenureMonths, item.quantity - 1)
                      }
                      className="w-7 h-7 rounded-lg border border-amber-900/20 text-[#2c1e16] font-semibold hover:bg-[#f3ece1] cursor-pointer"
                    >
                      −
                    </button>
                    <span className="text-xs font-semibold text-[#2c1e16] px-2">
                      Qty: {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={atMaxStock}
                      onClick={() =>
                        updateQuantity(item.productId, item.tenureMonths, item.quantity + 1)
                      }
                      className="w-7 h-7 rounded-lg border border-amber-900/20 text-[#2c1e16] font-semibold hover:bg-[#f3ece1] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      +
                    </button>
                    {atMaxStock && (
                      <span className="text-[11px] text-amber-800 ml-1">Max stock reached</span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeFromCart(item.productId, item.tenureMonths)}
                className="text-xs font-medium text-rose-700 hover:underline cursor-pointer"
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>

      {/* Checkout Box */}
      <div className="bg-[#fffdf9] p-6 rounded-2xl border border-amber-900/15 h-fit">
        <h3 className="text-lg font-bold text-[#2c1e16]">Delivery & Summary</h3>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleCheckout} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5c4535] mb-1">
              Preferred Delivery Date
            </label>
            <input
              type="date"
              required
              min={todayStr}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-amber-900/20 bg-white text-[#2c1e16] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5c4535] mb-1">
              Delivery Address
            </label>
            <textarea
              rows="2"
              required
              minLength={10}
              placeholder="House/Flat no., street, landmark, city, pincode"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-amber-900/20 bg-white text-[#2c1e16] text-sm"
            />
          </div>

          <div className="pt-3 border-t border-amber-900/10 space-y-2 text-sm">
            <div className="flex justify-between text-[#5c4535]">
              <span>First Month Rent</span>
              <span>₹{monthlyTotal}</span>
            </div>
            <div className="flex justify-between text-[#5c4535]">
              <span>Refundable Deposit</span>
              <span>₹{depositTotal}</span>
            </div>
            <div className="flex justify-between font-bold text-[#2c1e16] text-base pt-2 border-t border-amber-900/10">
              <span>Total Payable Now</span>
              <span>₹{payableNow}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Placing Order...' : user ? 'Confirm Rental Order' : 'Login to Checkout'}
          </button>
        </form>
      </div>
    </div>
  );
}