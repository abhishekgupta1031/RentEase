import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

export default function MyRentals() {
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeIssue, setActiveIssue] = useState(null);
  const [issueText, setIssueText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState('');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchData = useCallback(async () => {
    setError('');
    try {
      const [ordersRes, reqRes] = await Promise.all([
        API.get('/orders/my'),
        API.get('/maintenance/my'),
      ]);
      setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : []);
      setRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch (err) {
      console.error('Failed to load rentals:', err);
      setError(
        err.response?.data?.message ||
          'Unable to load your rentals right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev.message === message ? { type: '', message: '' } : prev));
    }, 4000);
  };

  const handleOrderAction = async (orderId, action, extraMonths = 3) => {
    if (
      action === 'return' &&
      !window.confirm('Are you sure you want to request a return pickup for this rental?')
    ) {
      return;
    }

    setActionLoadingId(`${orderId}-${action}`);
    try {
      await API.put(`/orders/${orderId}/action`, { action, extraMonths });
      showFeedback(
        'success',
        action === 'extend'
          ? `Rental extended by ${extraMonths} months.`
          : 'Return pickup request submitted.'
      );
      await fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Unable to update rental.');
    } finally {
      setActionLoadingId('');
    }
  };

  const submitMaintenance = async (e) => {
    e.preventDefault();
    if (!activeIssue || !issueText.trim()) return;

    setSubmittingTicket(true);
    try {
      await API.post('/maintenance', {
        orderId: activeIssue.orderId,
        productId: activeIssue.productId,
        issueDescription: issueText.trim(),
      });
      setActiveIssue(null);
      setIssueText('');
      showFeedback('success', 'Maintenance ticket raised. Our technician team will reach out soon.');
      await fetchData();
    } catch (err) {
      showFeedback('error', err.response?.data?.message || 'Failed to submit maintenance request.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
      case 'Active':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'Return Requested':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Returned':
        return 'bg-stone-100 text-stone-700 border-stone-200';
      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-[#F6EFE6] text-[#5D3A1A] border-amber-900/15';
    }
  };

  const getTicketStatusBadge = (status) => {
    if (status === 'Resolved' || status === 'Completed') {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (status === 'In Progress') {
      return 'bg-sky-50 text-sky-800 border-sky-200';
    }
    return 'bg-amber-100 text-[#7C2D12] border-amber-300';
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-4 animate-pulse">
        <div className="h-8 w-44 bg-[#EFE6D8] rounded-lg" />
        {[1, 2].map((n) => (
          <div
            key={n}
            className="bg-[#FFFDF9] p-6 rounded-2xl border border-amber-900/15 space-y-3"
          >
            <div className="h-4 w-1/3 bg-[#EFE6D8] rounded" />
            <div className="h-4 w-2/3 bg-[#F6EFE6] rounded" />
            <div className="h-14 bg-[#F6EFE6] rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {feedback.message && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', message: '' })}
            className="text-xs font-bold opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="bg-[#FFFDF9] border border-rose-200 p-6 rounded-2xl text-center">
          <p className="font-semibold text-rose-800">Could not load rentals</p>
          <p className="text-sm text-[#6E5644] mt-1">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchData();
            }}
            className="mt-4 px-5 py-2 rounded-xl bg-[#5D3A1A] text-amber-50 text-sm font-semibold hover:bg-[#462B13] cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl font-bold text-[#2C1E16]">My Rentals</h2>
          <span className="text-xs font-medium text-[#7C5E46]">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        </div>

        {orders.length === 0 && !error ? (
          <div className="bg-[#FFFDF9] p-8 rounded-2xl border border-amber-900/15 text-center">
            <p className="text-base font-semibold text-[#2C1E16]">
              You have no active rentals yet
            </p>
            <p className="text-sm text-[#6E5644] mt-1">
              Explore flexible monthly plans on wooden furniture and home appliances.
            </p>
            <Link
              to="/"
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#B45309] text-white text-sm font-semibold hover:bg-[#92400E] transition"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const canModify = !['Returned', 'Cancelled', 'Return Requested'].includes(
                order.status
              );
              const isExtending = actionLoadingId === `${order._id}-extend`;
              const isReturning = actionLoadingId === `${order._id}-return`;

              return (
                <div
                  key={order._id}
                  className="bg-[#FFFDF9] p-5 rounded-2xl border border-amber-900/15 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap justify-between items-start sm:items-center gap-3 border-b border-amber-900/10 pb-3.5">
                    <div className="space-y-0.5">
                      <span className="text-xs font-mono text-[#7C5E46]">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </span>
                      <p className="text-sm font-medium text-[#2C1E16]">
                        Delivery: {new Date(order.deliveryDate).toLocaleDateString()} •{' '}
                        <span className="text-[#6E5644]">{order.deliveryAddress}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#2C1E16] mr-1">
                        ₹{order.totalAmount}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getOrderStatusBadge(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>

                      {canModify && (
                        <>
                          <button
                            type="button"
                            disabled={isExtending || isReturning}
                            onClick={() => handleOrderAction(order._id, 'extend', 3)}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-50 transition cursor-pointer"
                          >
                            {isExtending ? 'Extending...' : '+3 Mo Extend'}
                          </button>
                          <button
                            type="button"
                            disabled={isExtending || isReturning}
                            onClick={() => handleOrderAction(order._id, 'return')}
                            className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-[#7C2D12] border border-amber-200 hover:bg-amber-100 disabled:opacity-50 transition cursor-pointer"
                          >
                            {isReturning ? 'Requesting...' : 'Request Return'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-center justify-between gap-3 bg-[#F6EFE6] p-3.5 rounded-xl border border-amber-900/10"
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#2C1E16]">
                            {item.productId?.name || 'Rented Product'}
                          </p>
                          <p className="text-xs text-[#6E5644] mt-0.5">
                            {item.tenureMonths} Months • ₹{item.monthlyRent}/mo • Qty:{' '}
                            {item.quantity}
                          </p>
                        </div>

                        {item.productId &&
                          !['Returned', 'Cancelled'].includes(order.status) && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveIssue({
                                  orderId: order._id,
                                  productId: item.productId._id,
                                  productName: item.productId.name,
                                });
                                setIssueText('');
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FFFDF9] text-[#5D3A1A] border border-amber-900/20 hover:bg-[#EBE0D0] transition cursor-pointer"
                            >
                              Request Maintenance
                            </button>
                          )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeIssue && (
        <div className="bg-amber-50 border border-amber-300 p-5 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-[#2C1E16]">
              Report Maintenance Issue: {activeIssue.productName}
            </h3>
            <button
              type="button"
              onClick={() => setActiveIssue(null)}
              className="text-xs font-bold text-[#7C5E46] hover:text-[#2C1E16] cursor-pointer"
            >
              ✕
            </button>
          </div>
          <form onSubmit={submitMaintenance} className="mt-3 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="Describe issue (e.g., Cooling not working, leg loose...)"
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl border border-amber-300 bg-[#FFFDF9] text-sm text-[#2C1E16] focus:outline-none focus:ring-2 focus:ring-[#B45309]"
            />
            <button
              type="submit"
              disabled={submittingTicket}
              className="px-5 py-2 rounded-xl bg-[#5D3A1A] text-amber-50 text-sm font-semibold hover:bg-[#462B13] disabled:opacity-50 transition cursor-pointer"
            >
              {submittingTicket ? 'Submitting...' : 'Submit Ticket'}
            </button>
            <button
              type="button"
              onClick={() => setActiveIssue(null)}
              className="px-4 py-2 rounded-xl bg-[#FFFDF9] text-[#5C4535] text-sm border border-amber-900/20 hover:bg-[#F3ECE1] cursor-pointer"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-[#2C1E16] mb-3">Maintenance Tickets</h2>
        {requests.length === 0 ? (
          <div className="bg-[#FFFDF9] p-5 rounded-2xl border border-amber-900/15 text-sm text-[#6E5644]">
            No maintenance requests raised yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map((req) => (
              <div
                key={req._id}
                className="bg-[#FFFDF9] p-4 rounded-2xl border border-amber-900/15 flex justify-between items-start gap-3"
              >
                <div>
                  <p className="font-semibold text-sm text-[#2C1E16]">
                    {req.productId?.name || 'Product'}
                  </p>
                  <p className="text-xs text-[#6E5644] mt-1">{req.issueDescription}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${getTicketStatusBadge(
                    req.status
                  )}`}
                >
                  {req.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}