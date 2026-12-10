import { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { cartItems, addToCart } = useCart();
  const [selectedPlan, setSelectedPlan] = useState(
    product.rentalPlans?.[product.rentalPlans.length - 1] || {
      tenureMonths: 12,
      monthlyRent: 0,
    }
  );
  const [showDetails, setShowDetails] = useState(false);
  const [added, setAdded] = useState(false);

  const stockCount = Number(product.stock ?? 0);
  const isOutOfStock = stockCount <= 0;
  const isLowStock = stockCount > 0 && stockCount <= 3;

  const existingCartItem = cartItems.find(
    (item) =>
      item.productId === product._id &&
      item.tenureMonths === selectedPlan.tenureMonths
  );
  const currentInCart = existingCartItem?.quantity || 0;
  const maxAllowed = Math.max(0, Number(existingCartItem?.maxStock ?? stockCount));
  const isAtMaxStock = isOutOfStock || currentInCart >= maxAllowed;

  const tenureRentTotal = selectedPlan.monthlyRent * selectedPlan.tenureMonths;
  const upfrontTotal = selectedPlan.monthlyRent + product.securityDeposit;

  const handleAdd = () => {
    if (isAtMaxStock) return;
    const wasAdded = addToCart(product, selectedPlan);
    if (wasAdded) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  };

  return (
    <>
      <div className="bg-[#FFFDF9] rounded-2xl border border-amber-900/15 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col">
        <div className="h-48 sm:h-52 bg-[#EFE6D8] relative overflow-hidden">
          <img
            src={product.images?.[0] || 'https://placehold.co/600x400?text=RentEase'}
            alt={product.name}
            className={`w-full h-full object-cover transition ${
              isOutOfStock ? 'opacity-70 grayscale-[20%]' : ''
            }`}
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold rounded-full bg-[#FFFDF9]/95 text-[#5D3A1A] border border-amber-900/15">
            {product.category}
          </span>

          {isOutOfStock ? (
            <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-700 text-white">
              Out of Stock
            </span>
          ) : (
            isLowStock && (
              <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-[#7C2D12] border border-amber-300">
                Only {stockCount} left
              </span>
            )
          )}
        </div>

        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base sm:text-lg font-semibold text-[#2C1E16] leading-snug">
                {product.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowDetails(true)}
                className="text-xs font-semibold text-[#B45309] hover:underline shrink-0 cursor-pointer"
              >
                Specs
              </button>
            </div>
            <p className="text-sm text-[#6E5644] mt-1 line-clamp-2">
              {product.description}
            </p>

            {/* Tenure Selector */}
            <div className="mt-4">
              <p className="text-xs font-medium text-[#7C5E46] mb-1.5">
                Select Tenure:
              </p>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {(product.rentalPlans || []).map((plan) => (
                  <button
                    key={plan.tenureMonths}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                      selectedPlan.tenureMonths === plan.tenureMonths
                        ? 'bg-[#5D3A1A] text-amber-50 border-[#5D3A1A]'
                        : 'bg-[#F6EFE6] text-[#4A3525] border-amber-900/15 hover:bg-[#EBE0D0]'
                    }`}
                  >
                    {plan.tenureMonths} Mo
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-amber-900/10">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-lg sm:text-xl font-bold text-[#2C1E16]">
                  ₹{selectedPlan.monthlyRent}
                </span>
                <span className="text-xs text-[#7C5E46]">/month</span>
              </div>
              <span className="text-xs text-[#7C5E46] text-right">
                Deposit: ₹{product.securityDeposit}
              </span>
            </div>

            <button
              type="button"
              disabled={isAtMaxStock}
              onClick={handleAdd}
              className={`mt-3 w-full py-2.5 rounded-xl text-sm font-semibold transition ${
                isOutOfStock
                  ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  : isAtMaxStock
                  ? 'bg-amber-100 text-[#7C5E46] border border-amber-900/15 cursor-not-allowed'
                  : added
                  ? 'bg-emerald-700 text-white cursor-pointer'
                  : 'bg-[#B45309] text-white hover:bg-[#92400E] cursor-pointer'
              }`}
            >
              {isOutOfStock
                ? 'Unavailable'
                : isAtMaxStock
                ? 'Max Stock in Cart'
                : added
                ? 'Added to Cart ✓'
                : 'Rent Now'}
            </button>
          </div>
        </div>
      </div>

      {/* Specs & Cost Breakdown Modal */}
      {showDetails && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#FFFDF9] rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 border border-amber-900/20 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-3">
              <div>
                <span className="text-xs font-semibold text-[#B45309]">{product.category}</span>
                <h3 className="text-lg sm:text-xl font-bold text-[#2C1E16]">{product.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDetails(false)}
                className="text-[#7C5E46] hover:text-[#2C1E16] text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-sm text-[#5C4535]">{product.description}</p>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="bg-[#F6EFE6] p-3.5 rounded-xl space-y-1.5 text-xs">
                <p className="font-semibold text-[#3E2723]">Specifications</p>
                {Object.entries(product.specs).map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-4 text-[#5C4535]">
                    <span className="capitalize">{key}</span>
                    <span className="font-medium text-[#2C1E16] text-right">{String(val)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-amber-50 p-3.5 rounded-xl space-y-1.5 text-xs border border-amber-200/70">
              <p className="font-semibold text-[#5D3A1A]">
                Plan Summary ({selectedPlan.tenureMonths} Months)
              </p>
              <div className="flex justify-between text-[#5C4535]">
                <span>Monthly Rent</span>
                <span>₹{selectedPlan.monthlyRent}/mo</span>
              </div>
              <div className="flex justify-between text-[#5C4535]">
                <span>Total {selectedPlan.tenureMonths}-Month Rent</span>
                <span>₹{tenureRentTotal}</span>
              </div>
              <div className="flex justify-between text-[#5C4535]">
                <span>Refundable Security Deposit</span>
                <span>₹{product.securityDeposit}</span>
              </div>
              <div className="flex justify-between font-bold text-[#2C1E16] pt-1.5 border-t border-amber-200">
                <span>Payable at Checkout (1st Mo + Deposit)</span>
                <span>₹{upfrontTotal}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={isAtMaxStock}
              onClick={() => {
                handleAdd();
                setShowDetails(false);
              }}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition ${
                isAtMaxStock
                  ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                  : 'bg-[#5D3A1A] text-amber-50 hover:bg-[#462B13] cursor-pointer'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : isAtMaxStock
                ? 'Max Stock in Cart'
                : `Add ${selectedPlan.tenureMonths}-Month Plan to Cart`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}