import { useEffect, useState } from "react";
import { BarChart3, Bell, Boxes, CalendarRange, CreditCard, Pencil, Plus, QrCode, ReceiptText, TicketPercent, Trash2, Users } from "lucide-react";

import AnimatedPage from "../components/AnimatedPage";
import LoadingScreen from "../components/LoadingScreen";
import StatCard from "../components/StatCard";
import { adminApi, apiError } from "../services/api";
import { formatCurrency, formatDate, statusTone } from "../utils/format";

const tabs = [
  { id: "drinks", label: "Drinks", icon: Plus },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "orders", label: "Orders", icon: ReceiptText },
  { id: "bookings", label: "Bookings", icon: CalendarRange },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "coupons", label: "Coupons", icon: TicketPercent },
  { id: "tables", label: "Tables", icon: QrCode },
  { id: "broadcast", label: "Broadcast", icon: Bell },
  { id: "users", label: "Users", icon: Users },
];

const blankDrink = {
  name: "",
  category: "Whiskey",
  alcohol_percentage: 0,
  ingredients: "",
  description: "",
  price: 0,
  rating: 4.5,
  is_available: true,
  image_url: "",
  serving_style: "",
  calories: 0,
  origin_history: "",
  featured: false,
  trending: false,
  stock_quantity: 20,
  reorder_level: 10,
};

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("drinks");
  const [summary, setSummary] = useState(null);
  const [drinks, setDrinks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [tables, setTables] = useState([]);
  const [users, setUsers] = useState([]);
  const [couponForm, setCouponForm] = useState({ code: "", description: "", discount_type: "percent", discount_value: 10, min_order_amount: 50 });
  const [tableForm, setTableForm] = useState({ table_number: "", zone: "Main Lounge", seats: 2 });
  const [broadcastForm, setBroadcastForm] = useState({ title: "", message: "", type: "broadcast" });
  const [form, setForm] = useState(blankDrink);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadAll() {
    setLoading(true);
    setMessage("");
    try {
      const [summaryResponse, drinksResponse, inventoryResponse, ordersResponse, bookingsResponse, paymentsResponse, couponsResponse, tablesResponse, usersResponse] = await Promise.all([
        adminApi.summary(),
        adminApi.drinks(),
        adminApi.inventory(),
        adminApi.orders(),
        adminApi.bookings(),
        adminApi.payments(),
        adminApi.coupons(),
        adminApi.tables(),
        adminApi.users(),
      ]);
      setSummary(summaryResponse.data);
      setDrinks(drinksResponse.data.drinks);
      setCategories(drinksResponse.data.categories);
      setInventory(inventoryResponse.data.inventory);
      setOrders(ordersResponse.data.orders);
      setBookings(bookingsResponse.data.bookings);
      setPayments(paymentsResponse.data.payments);
      setCoupons(couponsResponse.data.coupons);
      setTables(tablesResponse.data.tables);
      setUsers(usersResponse.data.users);
      if (drinksResponse.data.categories[0] && form.category === "Whiskey") {
        setForm((current) => ({ ...current, category: drinksResponse.data.categories[0].name }));
      }
    } catch (err) {
      setMessage(apiError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm({ ...blankDrink, category: categories[0]?.name || "Whiskey" });
  }

  function editDrink(drink) {
    setEditingId(drink.id);
    setForm({
      name: drink.name,
      category: drink.category,
      alcohol_percentage: drink.alcohol_percentage,
      ingredients: (drink.ingredients || []).join(", "),
      description: drink.description,
      price: drink.price,
      rating: drink.rating,
      is_available: drink.is_available,
      image_url: drink.image_url,
      serving_style: drink.serving_style,
      calories: drink.calories,
      origin_history: drink.origin_history,
      featured: drink.featured,
      trending: drink.trending,
      stock_quantity: drink.stock_quantity,
      reorder_level: 10,
    });
    setActiveTab("drinks");
  }

  async function submitDrink(event) {
    event.preventDefault();
    setMessage("");
    const payload = {
      ...form,
      ingredients: form.ingredients.split(",").map((item) => item.trim()).filter(Boolean),
      alcohol_percentage: Number(form.alcohol_percentage),
      price: Number(form.price),
      rating: Number(form.rating),
      calories: Number(form.calories),
      stock_quantity: Number(form.stock_quantity),
      reorder_level: Number(form.reorder_level),
    };
    try {
      if (editingId) {
        await adminApi.updateDrink(editingId, payload);
        setMessage("Drink updated.");
      } else {
        await adminApi.createDrink(payload);
        setMessage("Drink created.");
      }
      resetForm();
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function deleteDrink(id) {
    if (!window.confirm("Remove this drink from the active menu?")) return;
    try {
      const { data } = await adminApi.deleteDrink(id);
      setMessage(data.message);
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function updateInventory(id, payload) {
    try {
      await adminApi.updateInventory(id, payload);
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      await adminApi.updateOrderStatus(id, status);
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function updateBookingStatus(id, status) {
    try {
      await adminApi.updateBookingStatus(id, { status });
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function submitCoupon(event) {
    event.preventDefault();
    try {
      await adminApi.createCoupon({ ...couponForm, discount_value: Number(couponForm.discount_value), min_order_amount: Number(couponForm.min_order_amount) });
      setCouponForm({ code: "", description: "", discount_type: "percent", discount_value: 10, min_order_amount: 50 });
      setMessage("Coupon created.");
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function submitTable(event) {
    event.preventDefault();
    try {
      await adminApi.createTable({ ...tableForm, seats: Number(tableForm.seats) });
      setTableForm({ table_number: "", zone: "Main Lounge", seats: 2 });
      setMessage("Table created.");
      await loadAll();
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  async function submitBroadcast(event) {
    event.preventDefault();
    try {
      await adminApi.broadcastNotification(broadcastForm);
      setBroadcastForm({ title: "", message: "", type: "broadcast" });
      setMessage("Broadcast sent.");
    } catch (err) {
      setMessage(apiError(err));
    }
  }

  if (loading) return <LoadingScreen label="Opening admin panel" />;

  return (
    <AnimatedPage>
      <section className="section-shell py-10">
        <p className="eyebrow">Admin Panel</p>
        <h1 className="mt-3 font-display text-5xl font-black text-white">Operations command center</h1>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          <StatCard icon={Users} label="Users" value={summary?.users || 0} />
          <StatCard icon={Plus} label="Drinks" value={summary?.drinks || 0} />
          <StatCard icon={ReceiptText} label="Orders" value={summary?.orders || 0} />
          <StatCard icon={BarChart3} label="Revenue" value={formatCurrency(summary?.revenue || 0)} />
          <StatCard icon={Boxes} label="Low Stock" value={summary?.low_stock || 0} />
        </div>

        {message ? <div className="mt-6 rounded-lg border border-barrel-ember/25 bg-barrel-ember/10 p-4 text-sm text-barrel-ember">{message}</div> : null}

        <div className="mt-8 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`ghost-button ${activeTab === tab.id ? "border-barrel-ember/60 text-barrel-ember" : ""}`}
              >
                <Icon size={17} /> {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === "drinks" ? (
          <div className="mt-8 grid gap-8 xl:grid-cols-[420px_1fr]">
            <form onSubmit={submitDrink} className="glass-panel h-fit rounded-lg p-6">
              <h2 className="font-display text-3xl font-bold text-white">{editingId ? "Edit drink" : "Add drink"}</h2>
              <div className="mt-5 grid gap-4">
                <input className="field" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
                <select className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {categories.map((category) => <option key={category.id} value={category.name}>{category.name}</option>)}
                </select>
                <textarea className="field min-h-24" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
                <input className="field" placeholder="Ingredients, comma separated" value={form.ingredients} onChange={(event) => setForm({ ...form, ingredients: event.target.value })} />
                <input className="field" placeholder="Image URL" value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <input className="field" type="number" step="0.01" placeholder="Price" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
                  <input className="field" type="number" step="0.1" placeholder="ABV" value={form.alcohol_percentage} onChange={(event) => setForm({ ...form, alcohol_percentage: event.target.value })} />
                  <input className="field" type="number" step="0.1" placeholder="Rating" value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} />
                  <input className="field" type="number" placeholder="Calories" value={form.calories} onChange={(event) => setForm({ ...form, calories: event.target.value })} />
                  <input className="field" type="number" placeholder="Stock" value={form.stock_quantity} onChange={(event) => setForm({ ...form, stock_quantity: event.target.value })} />
                  <input className="field" type="number" placeholder="Reorder" value={form.reorder_level} onChange={(event) => setForm({ ...form, reorder_level: event.target.value })} />
                </div>
                <input className="field" placeholder="Serving style" value={form.serving_style} onChange={(event) => setForm({ ...form, serving_style: event.target.value })} />
                <textarea className="field min-h-24" placeholder="Origin/history" value={form.origin_history} onChange={(event) => setForm({ ...form, origin_history: event.target.value })} />
                <div className="grid gap-3 sm:grid-cols-3">
                  {["is_available", "featured", "trending"].map((field) => (
                    <label key={field} className="flex items-center gap-2 rounded-md border border-white/10 bg-white/5 p-3 text-sm text-white/70">
                      <input type="checkbox" checked={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.checked })} />
                      {field.replace("_", " ")}
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button className="premium-button flex-1" type="submit">{editingId ? "Update" : "Create"}</button>
                {editingId ? <button className="ghost-button" type="button" onClick={resetForm}>Cancel</button> : null}
              </div>
            </form>

            <div className="glass-panel overflow-hidden rounded-lg">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-xs uppercase tracking-[0.18em] text-white/45">
                    <tr>
                      <th className="px-4 py-4">Drink</th>
                      <th className="px-4 py-4">Category</th>
                      <th className="px-4 py-4">Price</th>
                      <th className="px-4 py-4">Stock</th>
                      <th className="px-4 py-4">Status</th>
                      <th className="px-4 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {drinks.map((drink) => (
                      <tr key={drink.id} className="border-b border-white/10">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <img src={drink.image_url} alt={drink.name} className="h-12 w-12 rounded-md object-cover" />
                            <span className="font-bold text-white">{drink.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-white/60">{drink.category}</td>
                        <td className="px-4 py-4 text-barrel-ember">{formatCurrency(drink.price)}</td>
                        <td className="px-4 py-4 text-white/60">{drink.stock_quantity}</td>
                        <td className="px-4 py-4 text-white/60">{drink.is_available ? "Available" : "Archived"}</td>
                        <td className="px-4 py-4">
                          <div className="flex gap-2">
                            <button className="ghost-button px-3 py-2" type="button" onClick={() => editDrink(drink)}><Pencil size={16} /></button>
                            <button className="ghost-button px-3 py-2" type="button" onClick={() => deleteDrink(drink.id)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "inventory" ? (
          <div className="mt-8 grid gap-4">
            {inventory.map((item) => (
              <div key={item.id} className="glass-panel grid gap-4 rounded-lg p-4 md:grid-cols-[1fr_140px_140px_120px] md:items-center">
                <div>
                  <p className="font-display text-2xl font-bold text-white">{item.drink_name}</p>
                  <p className="text-sm text-white/45">{item.category} · {item.unit} · restocked {formatDate(item.last_restocked)}</p>
                </div>
                <input className="field" type="number" defaultValue={item.quantity} onBlur={(event) => updateInventory(item.id, { quantity: Number(event.target.value), reorder_level: item.reorder_level, unit: item.unit })} />
                <input className="field" type="number" defaultValue={item.reorder_level} onBlur={(event) => updateInventory(item.id, { quantity: item.quantity, reorder_level: Number(event.target.value), unit: item.unit })} />
                <span className={`rounded-md border px-3 py-2 text-center text-xs font-bold uppercase tracking-[0.14em] ${item.low_stock ? "border-barrel-ruby/35 bg-barrel-ruby/10 text-barrel-ruby" : "border-barrel-mint/35 bg-barrel-mint/10 text-barrel-mint"}`}>
                  {item.low_stock ? "Low" : "Healthy"}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === "orders" ? (
          <div className="mt-8 grid gap-4">
            {orders.map((order) => (
              <div key={order.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">Order #{order.id}</h2>
                    <p className="text-sm text-white/45">{order.user?.name} · {formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`rounded-md border px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${statusTone(order.status)}`}>{order.status}</span>
                    <span className="font-black text-barrel-ember">{formatCurrency(order.total)}</span>
                    <select className="field w-40" value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value)}>
                      {["received", "preparing", "ready", "served", "completed", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {order.items.map((item) => (
                    <span key={item.id} className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/65">
                      {item.quantity} × {item.drink.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === "bookings" ? (
          <div className="mt-8 grid gap-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">{booking.name}</h2>
                    <p className="text-sm text-white/45">{booking.booking_date} at {booking.booking_time} · {booking.guests} guests · {booking.table_type}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-md border px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] ${statusTone(booking.status)}`}>{booking.status}</span>
                    <select className="field w-40" value={booking.status} onChange={(event) => updateBookingStatus(booking.id, event.target.value)}>
                      {["pending", "approved", "seated", "completed", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </div>
                </div>
                {booking.special_requests ? <p className="mt-4 text-sm text-white/60">{booking.special_requests}</p> : null}
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === "payments" ? (
          <div className="mt-8 grid gap-4">
            {payments.map((payment) => (
              <div key={payment.id} className="glass-panel rounded-lg p-5">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">{payment.receipt_number}</h2>
                    <p className="text-sm text-white/45">{payment.provider} · {payment.method || "pending method"} · {formatDate(payment.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-barrel-ember">{formatCurrency(payment.amount)}</p>
                    <p className="text-xs uppercase tracking-[0.14em] text-white/35">{payment.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === "coupons" ? (
          <div className="mt-8 grid gap-8 xl:grid-cols-[360px_1fr]">
            <form onSubmit={submitCoupon} className="glass-panel h-fit rounded-lg p-6">
              <h2 className="font-display text-3xl font-bold text-white">Create coupon</h2>
              <div className="mt-5 grid gap-4">
                <input className="field" placeholder="Code" value={couponForm.code} onChange={(event) => setCouponForm({ ...couponForm, code: event.target.value.toUpperCase() })} required />
                <input className="field" placeholder="Description" value={couponForm.description} onChange={(event) => setCouponForm({ ...couponForm, description: event.target.value })} />
                <select className="field" value={couponForm.discount_type} onChange={(event) => setCouponForm({ ...couponForm, discount_type: event.target.value })}>
                  <option value="percent">Percent</option>
                  <option value="flat">Flat</option>
                </select>
                <input className="field" type="number" value={couponForm.discount_value} onChange={(event) => setCouponForm({ ...couponForm, discount_value: event.target.value })} />
                <input className="field" type="number" value={couponForm.min_order_amount} onChange={(event) => setCouponForm({ ...couponForm, min_order_amount: event.target.value })} />
              </div>
              <button className="premium-button mt-6 w-full" type="submit">Create coupon</button>
            </form>
            <div className="grid gap-4">
              {coupons.map((coupon) => (
                <div key={coupon.id} className="glass-panel rounded-lg p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">{coupon.code}</h2>
                      <p className="text-sm text-white/50">{coupon.description}</p>
                    </div>
                    <span className="font-black text-barrel-ember">{coupon.discount_type === "percent" ? `${coupon.discount_value}%` : formatCurrency(coupon.discount_value)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "tables" ? (
          <div className="mt-8 grid gap-8 xl:grid-cols-[360px_1fr]">
            <form onSubmit={submitTable} className="glass-panel h-fit rounded-lg p-6">
              <h2 className="font-display text-3xl font-bold text-white">Add table</h2>
              <div className="mt-5 grid gap-4">
                <input className="field" placeholder="Table number" value={tableForm.table_number} onChange={(event) => setTableForm({ ...tableForm, table_number: event.target.value })} required />
                <input className="field" placeholder="Zone" value={tableForm.zone} onChange={(event) => setTableForm({ ...tableForm, zone: event.target.value })} />
                <input className="field" type="number" min="1" value={tableForm.seats} onChange={(event) => setTableForm({ ...tableForm, seats: event.target.value })} />
              </div>
              <button className="premium-button mt-6 w-full" type="submit">Create table</button>
            </form>
            <div className="grid gap-4">
              {tables.map((table) => (
                <div key={table.id} className="glass-panel rounded-lg p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">Table {table.table_number}</h2>
                      <p className="text-sm text-white/50">{table.zone} · {table.seats} seats</p>
                    </div>
                    <span className="text-xs uppercase tracking-[0.14em] text-barrel-ember">{table.qr_token}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "broadcast" ? (
          <form onSubmit={submitBroadcast} className="mt-8 glass-panel rounded-lg p-6">
            <h2 className="font-display text-3xl font-bold text-white">Broadcast notification</h2>
            <div className="mt-5 grid gap-4">
              <input className="field" placeholder="Title" value={broadcastForm.title} onChange={(event) => setBroadcastForm({ ...broadcastForm, title: event.target.value })} required />
              <textarea className="field min-h-28" placeholder="Message" value={broadcastForm.message} onChange={(event) => setBroadcastForm({ ...broadcastForm, message: event.target.value })} required />
            </div>
            <button className="premium-button mt-6" type="submit">Send broadcast</button>
          </form>
        ) : null}

        {activeTab === "users" ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {users.map((user) => (
              <div key={user.id} className="glass-panel rounded-lg p-5">
                <p className="font-display text-2xl font-bold text-white">{user.name}</p>
                <p className="mt-1 text-sm text-white/50">{user.email}</p>
                <p className="mt-4 text-sm text-white/45">Joined {formatDate(user.created_at)}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(user.preferred_categories || []).map((category) => (
                    <span key={category} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/60">{category}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </AnimatedPage>
  );
}
