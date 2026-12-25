import { useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconPackage, IconSearch, IconUsers } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

type Customer = { customerName: string; phone: string; email: string; address: string; orderCount: number; lifetimeValue: number; lastOrderAt: string };
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;

export function meta() {
  return [{ title: "Customers | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminCustomersRoute() {
  const { status, session } = useSession();
  const customersQuery = useActionQuery<Customer[]>("list-admin-customers", {}, { enabled: status === "authenticated" });
  const [search, setSearch] = useState("");
  const customers = customersQuery.data ?? [];
  const visible = useMemo(() => customers.filter((customer) =>
    [customer.customerName, customer.phone, customer.email, customer.address].join(" ").toLowerCase().includes(search.toLowerCase())
  ), [customers, search]);
  return <main className="admin-page">
    <header className="admin-header">
      <Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link>
      <nav className="admin-nav"><Link to="/admin/dashboard">Overview</Link><Link to="/admin">Products</Link><Link to="/admin/categories">Categories</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/reviews">Reviews</Link><Link to="/admin/customers" aria-current="page">Customers</Link></nav>
      <Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link>
    </header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">CUSTOMER RELATIONSHIPS</span><h1>Customers</h1><p>Customer directory based on submitted orders and contact details.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><span className="admin-total">{customers.length} customers</span></div>
      <section className="admin-list-card">
        <div className="admin-list-heading"><div><span className="admin-kicker">ORDER HISTORY</span><h2>Customer directory</h2></div><label className="admin-search"><IconSearch size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer, phone, email or address"/></label></div>
        {status !== "authenticated" ? <div className="admin-empty">Sign in with the authorized store-admin account to view customers.</div>
        : customersQuery.isLoading ? <div className="admin-empty">Loading customer directory…</div>
        : customersQuery.isError ? <div className="admin-empty">Customer data could not be loaded. Check administrator access and try again.</div>
        : visible.length === 0 ? <div className="admin-empty"><IconUsers size={24}/> No customers match your search.</div>
        : <div className="admin-customer-list">{visible.map((customer) => <article key={customer.phone || customer.email}>
          <div className="admin-customer-main"><b>{customer.customerName}</b><a href={`tel:${customer.phone}`}>{customer.phone}</a><a href={`mailto:${customer.email}`}>{customer.email}</a><p>{customer.address}</p></div>
          <div className="admin-customer-stats"><strong>{customer.orderCount}</strong><small>Orders</small></div>
          <div className="admin-customer-stats"><strong>{money(customer.lifetimeValue)}</strong><small>Order value</small></div>
          <div className="admin-customer-date"><small>Last order</small><b>{new Date(customer.lastOrderAt).toLocaleDateString("en-PK")}</b></div>
        </article>)}</div>}
      </section>
      <p className="admin-footnote">Customer records are derived from order history; this store does not currently have a separate customer profile table.</p>
    </div>
  </main>;
}
