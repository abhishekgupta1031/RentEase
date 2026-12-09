import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function AdminDashboard() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'Furniture',
    description: '',
    image: '',
    securityDeposit: 1500,
    stock: 5,
    rent3: 1200,
    rent6: 1000,
    rent12: 850,
  });

  const loadAll = async () => {
    try {
      const [oRes, pRes, tRes] = await Promise.all([
        API.get('/orders'),
        API.get('/products'),
        API.get('/maintenance'),
      ]);
      setOrders(oRes.data);
      setProducts(pRes.data);
      setTickets(tRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeOrders = orders.filter((o) =>
    ['Active', 'Delivered', 'Return Requested'].includes(o.status)
  );
  const estimatedMRR = activeOrders.reduce((sum, order) => {
    const orderMonthly = (order.items || []).reduce(
      (iSum, item) => iSum + item.monthlyRent * item.quantity,
      0
    );
    return sum + orderMonthly;
  }, 0);

  const handleOrderStatus = async (id, status) => {
    await API.put(`/orders/${id}/status`, { status });
    loadAll();
  };

  const handleTicketStatus = async (id, status) => {
    await API.put(`/maintenance/${id}/status`, { status });
    loadAll();
  };

  const resetForm = () => {
    setEditingId(null);
    setProductForm({
      name: '',
      category: 'Furniture',
      description: '',
      image: '',
      securityDeposit: 1500,
      stock: 5,
      rent3: 1200,
      rent6: 1000,
      rent12: 850,
    });
  };

  const startEditProduct = (p) => {
    setEditingId(p._id);
    const r3 = p.rentalPlans?.find((r) => r.tenureMonths === 3)?.monthlyRent ?? 1200;
    const r6 = p.rentalPlans?.find((r) => r.tenureMonths === 6)?.monthlyRent ?? 1000;
    const r12 = p.rentalPlans?.find((r) => r.tenureMonths === 12)?.monthlyRent ?? 850;
    setProductForm({
      name: p.name,
      category: p.category,
      description: p.description,
      image: p.images?.[0] || '',
      securityDeposit: p.securityDeposit,
      stock: p.stock,
      rent3: r3,
      rent6: r6,
      rent12: r12,
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: productForm.name,
      category: productForm.category,
      description: productForm.description,
      images: productForm.image ? [productForm.image] : [],
      securityDeposit: Number(productForm.securityDeposit),
      stock: Number(productForm.stock),
      rentalPlans: [
        { tenureMonths: 3, monthlyRent: Number(productForm.rent3) },
        { tenureMonths: 6, monthlyRent: Number(productForm.rent6) },
        { tenureMonths: 12, monthlyRent: Number(productForm.rent12) },
      ],
    };

    if (editingId) {
      await API.put(`/products/${editingId}`, payload);
    } else {
      await API.post('/products', payload);
    }
    resetForm();
    loadAll();
  };

  const handleDeleteProduct = async (id) => {
    await API.delete(`/products/${id}`);
    loadAll();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500">Active / Ongoing Rentals</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{activeOrders.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500">Est. Monthly Rent (MRR)</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">₹{estimatedMRR}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500">Catalog Products</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">{products.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500">Open Maintenance Tickets</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {tickets.filter((t) => t.status !== 'Resolved').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mt-8 mb-6">
        {[
          { key: 'orders', label: `Orders & Returns (${orders.length})` },
          { key: 'products', label: `Inventory (${products.length})` },
          { key: 'tickets', label: `Maintenance (${tickets.length})` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
              tab === t.key
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-4"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {order.userId?.name} ({order.userId?.phone})
                </p>
                <p className="text-xs text-slate-500">
                  Address: {order.deliveryAddress} • Delivery:{' '}
                  {new Date(order.deliveryDate).toLocaleDateString()} • Total: ₹{order.totalAmount}
                </p>
              </div>
              <select
                value={order.status}
                onChange={(e) => handleOrderStatus(order._id, e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-slate-50"
              >
                {['Pending', 'Delivered', 'Active', 'Return Requested', 'Returned', 'Cancelled'].map(
                  (st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  )
                )}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Inventory Tab */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-bold text-slate-900">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h3>
            <input
              type="text"
              placeholder="Product Name"
              required
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <select
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            >
              <option value="Furniture">Furniture</option>
              <option value="Appliances">Appliances</option>
            </select>
            <input
              type="text"
              placeholder="Image URL"
              value={productForm.image}
              onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <textarea
              placeholder="Description"
              required
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Deposit (₹)"
                value={productForm.securityDeposit}
                onChange={(e) =>
                  setProductForm({ ...productForm, securityDeposit: e.target.value })
                }
                className="px-3 py-2 rounded-xl border text-sm"
              />
              <input
                type="number"
                placeholder="Stock"
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                className="px-3 py-2 rounded-xl border text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="3m Rent"
                value={productForm.rent3}
                onChange={(e) => setProductForm({ ...productForm, rent3: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              />
              <input
                type="number"
                placeholder="6m Rent"
                value={productForm.rent6}
                onChange={(e) => setProductForm({ ...productForm, rent6: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              />
              <input
                type="number"
                placeholder="12m Rent"
                value={productForm.rent12}
                onChange={(e) => setProductForm({ ...productForm, rent12: e.target.value })}
                className="px-2 py-2 rounded-xl border text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
              >
                {editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3 py-2.5 rounded-xl border text-sm text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {products.map((p) => (
              <div
                key={p._id}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center gap-2"
              >
                <div>
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500">
                    {p.category} • Stock: {p.stock} • Deposit: ₹{p.securityDeposit}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => startEditProduct(p)}
                    className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(p._id)}
                    className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Maintenance Tab */}
      {tab === 'tickets' && (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t._id}
              className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-4"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {t.productId?.name} —{' '}
                  <span className="text-xs font-normal text-slate-500">by {t.userId?.name}</span>
                </p>
                <p className="text-sm text-slate-600 mt-0.5">{t.issueDescription}</p>
              </div>
              <select
                value={t.status}
                onChange={(e) => handleTicketStatus(t._id, e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-slate-50"
              >
                {['Open', 'In Progress', 'Resolved'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}