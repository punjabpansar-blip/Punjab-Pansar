import { useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconChartBar, IconClipboardList, IconPackage, IconRefresh, IconShoppingBag } from "@tabler/icons-react";
import { Link } from "react-router";

type Summary = {
  productCount: number;
  orderCount: number;
  pendingCount: number;
  activeOrderValue: number;
  recentOrders: { id: string; customerName: string; total: number; status: string; createdAt: string }[];
};
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
const shortId = (id: string) => id.slice(0, 8).toUpperCase();

export function meta() {
  return [{ title: "Store Overview | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminDashboardRoute() {
  const { status, session } = useSession();
  const summary = useActionQuery<Summary>("get-admin-summary", {}, { enabled: status === "authenticated" });
  const data = summary.data;
  return <main className="admin-page">
    <header className="admin-header">
      <Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link>
      <nav className="admin-nav"><Link to="/admin/dashboard" aria-current="page">Overview</Link><Link to="/admin">Products</Link><Link to="/admin/categories">Categories</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/reviews">Reviews</Link><Link to="/admin/customers">Customers</Link></nav>
      <Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link>
    </header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">STORE CONTROL CENTRE</span><h1>Overview</h1><p>Your live Punjab Pansar store activity and order summary.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><button className="admin-refresh" onClick={() => summary.refetch()} disabled={summary.isFetching}><IconRefresh size={15}/> Refresh</button></div>
      {status !== "authenticated" ? <div className="admin-list-card admin-empty">Sign in with the authorized store-admin account to view store analytics.</div>
      : summary.isLoading ? <div className="admin-list-card admin-empty">Loading live store figures…</div>
      : summary.isError || !data ? <div className="admin-list-card admin-empty">Store overview could not be loaded. Check administrator access and try again.</div>
      : <>
        <div className="admin-stats admin-dashboard-stats">
          <article><span><IconPackage size={16}/> Products in catalogue</span><strong>{data.productCount}</strong><Link to="/admin">Manage products →</Link></article>
          <article><span><IconClipboardList size={16}/> Total customer orders</span><strong>{data.orderCount}</strong><Link to="/admin/orders">View all orders →</Link></article>
          <article><span><IconShoppingBag size={16}/> Awaiting confirmation</span><strong>{data.pendingCount}</strong><Link to="/admin/orders?status=pending">Process pending →</Link></article>
          <article><span><IconChartBar size={16}/> Order value (excluding cancelled)</span><strong>{money(data.activeOrderValue)}</strong><small>Based on recorded order totals</small></article>
        </div>
        <section className="admin-list-card admin-recent-orders">
          <div className="admin-list-heading"><div><span className="admin-kicker">LATEST ACTIVITY</span><h2>Recent orders</h2></div><Link className="admin-refresh" to="/admin/orders">View all orders →</Link></div>
          {data.recentOrders.length === 0 ? <div className="admin-empty">No customer orders have been placed yet.</div> : <div className="admin-recent-list">{data.recentOrders.map((order) => <article key={order.id}><div><b>#{shortId(order.id)} · {order.customerName}</b><small>{new Date(order.createdAt).toLocaleString("en-PK", { dateStyle:"medium", timeStyle:"short" })}</small></div><strong>{money(order.total)}</strong><span className={`admin-status-pill status-${order.status}`}>{order.status}</span><Link to="/admin/orders">Open</Link></article>)}</div>}
        </section>
      </>}
    </div>
  </main>;
}
