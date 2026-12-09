import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function MyRentals() {
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeIssue, setActiveIssue] = useState(null);
  const [issueText, setIssueText] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [ordersRes, reqRes] = await Promise.all([
        API.get('/orders/my'),
        API.get('/maintenance/my'),
      ]);
      setOrders(ordersRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOrderAction = async (orderId, action, extraMonths = 3) => {
    try {
      await API.put(`/orders/${orderId}/action`, { action, extraMonths });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const submitMaintenance = async (e) => {
    e.preventDefault();
    if (!activeIssue || !issueText.trim()) return;
    try {
      await API.post('/maintenance', {
        orderId: activeIssue.orderId,
        productId: activeIssue.productId,
        issueDescription: issueText,
      });
      setActiveIssue(null);
      setIssueText('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request');
    }
  };

  if (loading) {
    return <p className="text-center py-12 text-slate-500">Loading your rentals...</p>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">My Rentals</h2>
        {orders.length === 0 ? (
          <p className="text-slate-500 bg-white p-6 rounded-2xl border border-slate-200">
            You have no active rentals yet.
          </p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4"
              >
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs text-slate-500">Order ID: {order._id}</span>
                    <p className="text-sm font-medium text-slate-700">
                      Delivery: {new Date(order.deliveryDate).toLocaleDateString()} • {order.deliveryAddress}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 mr-1">₹{order.totalAmount}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                      {order.status}
                    </span>

                    {!['Returned', 'Cancelled', 'Return Requested'].includes(order.status) && (
                      <>
                        <button
                          onClick={() => handleOrderAction(order._id, 'extend', 3)}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          +3 Mo Extend
                        </button>
                        <button
                          onClick={() => handleOrderAction(order._id, 'return')}
                          className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 cursor-pointer"
                        >
                          Request Return
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl"
                    >
                      <div>
                        <p className="font-semibold text-sm text-slate-900">
                          {item.productId?.name || 'Rented Product'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.tenureMonths} Months • ₹{item.monthlyRent}/mo • Qty: {item.quantity}
                        </p>
                      </div>

                      {item.productId && (
                        <button
                          onClick={() =>
                            setActiveIssue({
                              orderId: order._id,
                              productId: item.productId._id,
                              productName: item.productId.name,
                            })
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                        >
                          Request Maintenance
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeIssue && (
        <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl">
          <h3 className="font-bold text-slate-900">
            Report Maintenance Issue: {activeIssue.productName}
          </h3>
          <form onSubmit={submitMaintenance} className="mt-3 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="Describe issue (e.g., Cooling not working, leg loose...)"
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl border border-amber-300 bg-white text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
            >
              Submit Ticket
            </button>
            <button
              type="button"
              onClick={() => setActiveIssue(null)}
              className="px-4 py-2 rounded-xl bg-white text-slate-600 text-sm border cursor-pointer"
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-3">Maintenance Tickets</h2>
        {requests.length === 0 ? (
          <p className="text-sm text-slate-500">No maintenance requests raised.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.map((req) => (
              <div
                key={req._id}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-start"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-900">
                    {req.productId?.name || 'Product'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{req.issueDescription}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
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