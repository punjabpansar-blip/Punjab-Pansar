import { useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconClipboardList, IconPackage, IconRefresh, IconSearch } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

type OrderItem = { id: string; name: string; unitPrice: number; quantity: number };
type AdminOrder = {
  id: string; ownerEmail: string | null; customerName: string; phone: string; city: string; address: string;
  total: number; paymentMethod: string; status: string; createdAt: string; items: OrderItem[];
};
const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
const shortId = (id: string) => id.slice(0, 8).toUpperCase();

export function meta() {
  return [{ title: "Order Management | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminOrdersRoute() {
  const { status, session } = useSession();
  const authenticated = status === "authenticated";
  const ordersQuery = useActionQuery<AdminOrder[]>("list-admin-orders", { limit: 150 }, { enabled: authenticated });
  const updateStatus = useActionMutation<AdminOrder, { id: string; status: typeof statuses[number] }>("update-order-status");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const orders = ordersQuery.data ?? [];
  const visibleOrders = useMemo(() => orders.filter((order) => {
    const matchesStatus = filter === "all" || order.status === filter;
    const haystack = [order.customerName, order.phone, order.address, order.ownerEmail, order.id].join(" ").toLowerCase();
    return matchesStatus && haystack.includes(search.toLowerCase());
  }), [orders, filter, search]);
  const totalRevenue = orders.filter((order) => order.status !== "cancelled").reduce((sum, order) => sum + order.total, 0);
  const pendingCount = orders.filter((order) => order.status === "pending").length;

  const changeStatus = async (order: AdminOrder, nextStatus: string) => {
    if (!statuses.includes(nextStatus as typeof statuses[number])) return;
    setNotice("");
    try {
      await updateStatus.mutateAsync({ id: order.id, status: nextStatus as typeof statuses[number] });
      await ordersQuery.refetch();
      setNotice(`Order #${shortId(order.id)} updated to ${nextStatus}.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Order status could not be updated.");
    }
  };

  return <main className="admin-page">
    <header className="admin-header">
      <Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link>
      <nav className="admin-nav"><Link to="/admin/dashboard">Overview</Link><Link to="/admin">Products</Link><Link to="/admin/categories">Categories</Link><Link to="/admin/orders" aria-current="page">Orders</Link><Link to="/admin/reviews">Reviews</Link><Link to="/admin/customers">Customers</Link></nav>
      <Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link>
    </header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">SALES & FULFILMENT</span><h1>Orders</h1><p>Review customer details, purchased items and update delivery progress.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><span className="admin-total">{orders.length} orders</span></div>
      {notice && <div className="admin-notice" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
      <div className="admin-stats">
        <article><span>Total orders</span><strong>{orders.length}</strong></article>
        <article><span>Awaiting confirmation</span><strong>{pendingCount}</strong></article>
        <article><span>Order value (excl. cancelled)</span><strong>{money(totalRevenue)}</strong></article>
      </div>
      <section className="admin-list-card admin-orders-card">
        <div className="admin-list-heading">
          <div><span className="admin-kicker">CUSTOMER ORDERS</span><h2>Manage orders</h2></div>
          <button className="admin-refresh" onClick={() => ordersQuery.refetch()} disabled={ordersQuery.isFetching}><IconRefresh size={15}/> Refresh</button>
        </div>
        <div className="admin-order-tools">
          <label className="admin-search"><IconSearch size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, address or order ID"/></label>
          <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter orders by status"><option value="all">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</select>
        </div>
        {status !== "authenticated" ? <div className="admin-empty">Sign in with the authorized store-admin account to view customer orders.</div>
        : ordersQuery.isLoading ? <div className="admin-empty">Loading customer orders…</div>
        : ordersQuery.isError ? <div className="admin-empty">Orders could not be loaded. Confirm your store-admin access and try again.</div>
        : visibleOrders.length === 0 ? <div className="admin-empty"><IconClipboardList size={24}/> No matching orders found.</div>
        : <div className="admin-order-list">{visibleOrders.map((order) => <article className="admin-order-row" key={order.id}>
          <div className="admin-order-top"><div><b>Order #{shortId(order.id)}</b><small>{new Date(order.createdAt).toLocaleString("en-PK", { dateStyle:"medium", timeStyle:"short" })}</small></div><strong>{money(order.total)}</strong></div>
          <div className="admin-order-customer"><b>{order.customerName}</b><a href={`tel:${order.phone}`}>{order.phone}</a>{order.ownerEmail && <span>{order.ownerEmail}</span>}<p>{order.city ? `${order.city} · ` : ""}{order.address}</p></div>
          <div className="admin-order-items">{order.items.map((item) => <div key={item.id}><span>{item.name} × {item.quantity}</span><b>{money(item.unitPrice * item.quantity)}</b></div>)}</div>
          <div className="admin-order-bottom"><span className="admin-order-payment">Cash on delivery</span><label>Order status<select value={order.status} onChange={(event) => changeStatus(order, event.target.value)} disabled={updateStatus.isPending}>{statuses.map((value) => <option key={value} value={value}>{value[0].toUpperCase()+value.slice(1)}</option>)}</select></label></div>
        </article>)}</div>}
      </section>
    </div>
  </main>;
}
