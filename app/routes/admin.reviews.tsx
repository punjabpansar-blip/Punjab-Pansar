import { useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconPackage, IconRefresh, IconStar } from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router";

type Review = { id: string; productId: string; productName: string; customerName: string; rating: number; review: string; status: "pending" | "approved" | "rejected"; createdAt: string };

export function meta() {
  return [{ title: "Product Reviews | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminReviewsRoute() {
  const { status, session } = useSession();
  const query = useActionQuery<Review[]>("list-admin-reviews", { limit: 250 }, { enabled: status === "authenticated" });
  const update = useActionMutation<Review, { id: string; status: "pending" | "approved" | "rejected" }>("update-product-review-status");
  const [filter, setFilter] = useState("pending");
  const [notice, setNotice] = useState("");
  const reviews = query.data ?? [];
  const visible = reviews.filter((review) => filter === "all" || review.status === filter);
  const changeStatus = async (review: Review, next: "approved" | "rejected" | "pending") => {
    setNotice("");
    try { await update.mutateAsync({ id: review.id, status: next }); await query.refetch(); setNotice(`Review by ${review.customerName} marked ${next}.`); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Review status could not be updated."); }
  };
  return <main className="admin-page">
    <header className="admin-header"><Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link><nav className="admin-nav"><Link to="/admin/dashboard">Overview</Link><Link to="/admin">Products</Link><Link to="/admin/categories">Categories</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/reviews" aria-current="page">Reviews</Link><Link to="/admin/customers">Customers</Link></nav><Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link></header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">CUSTOMER FEEDBACK</span><h1>Product reviews</h1><p>Approve customer reviews before they appear publicly on product pages.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><button className="admin-refresh" onClick={() => query.refetch()} disabled={query.isFetching}><IconRefresh size={15}/> Refresh</button></div>
      {notice && <div className="admin-notice" role="status">{notice}</div>}
      <div className="admin-order-tools"><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter reviews"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All reviews</option></select><span className="admin-total">{reviews.filter((item) => item.status === "pending").length} awaiting review</span></div>
      <section className="admin-list-card">
        {status !== "authenticated" ? <div className="admin-empty">Sign in with the authorized store-admin account to moderate reviews.</div> : query.isLoading ? <div className="admin-empty">Loading reviews…</div> : query.isError ? <div className="admin-empty">Reviews could not be loaded. Check administrator access.</div> : visible.length === 0 ? <div className="admin-empty">No reviews in this filter.</div> : <div className="admin-review-list">{visible.map((review) => <article className="admin-review-row" key={review.id}><div className="admin-review-top"><div><b>{review.customerName}</b><small>{review.productName} · {new Date(review.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })}</small></div><span className={`admin-status-pill status-${review.status}`}>{review.status}</span></div><div className="admin-review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5-review.rating)}</div><p>{review.review}</p><div className="admin-review-actions"><button onClick={() => changeStatus(review, "approved")} disabled={update.isPending}>Approve & publish</button><button onClick={() => changeStatus(review, "rejected")} disabled={update.isPending}>Reject</button>{review.status !== "pending" && <button onClick={() => changeStatus(review, "pending")} disabled={update.isPending}>Return to pending</button>}</div></article>)}</div>}
      </section>
    </div>
  </main>;
}
