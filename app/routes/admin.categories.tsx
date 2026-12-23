import { useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconCheck, IconEdit, IconPackage, IconRefresh, IconTag } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";

type Category = { name: string; productCount: number };

export function meta() {
  return [{ title: "Categories | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminCategoriesRoute() {
  const { status, session } = useSession();
  const enabled = status === "authenticated";
  const categories = useActionQuery<Category[]>("manage-admin-categories", { operation: "list" }, { enabled });
  const rename = useActionMutation<{ renamed: string; category: string; productsUpdated: number }, { operation: "rename"; currentName: string; newName: string }>("manage-admin-categories");
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [notice, setNotice] = useState("");
  const rows = useMemo(() => categories.data ?? [], [categories.data]);

  const save = async () => {
    if (!editing || name.trim().length < 2) return;
    setNotice("");
    try {
      const result = await rename.mutateAsync({ operation: "rename", currentName: editing, newName: name.trim() });
      setNotice(`“${result.renamed}” renamed to “${result.category}”. ${result.productsUpdated} products updated.`);
      setEditing(null);
      setName("");
      await categories.refetch();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Category could not be renamed.");
    }
  };

  return <main className="admin-page">
    <header className="admin-header">
      <Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link>
      <nav className="admin-nav"><Link to="/admin/dashboard">Overview</Link><Link to="/admin">Products</Link><Link to="/admin/categories" aria-current="page">Categories</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/customers">Customers</Link></nav>
      <Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link>
    </header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">CATALOG ORGANISATION</span><h1>Categories</h1><p>Organise your product catalogue and rename categories across the storefront.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><span className="admin-total">{rows.length} categories</span></div>
      {notice && <div className="admin-notice" role="status">{notice}<button onClick={() => setNotice("")}>Dismiss</button></div>}
      <section className="admin-list-card">
        <div className="admin-list-heading"><div><span className="admin-kicker">PRODUCT GROUPS</span><h2>Store categories</h2></div><button className="admin-refresh" onClick={() => categories.refetch()} disabled={categories.isFetching}><IconRefresh size={15}/> Refresh</button></div>
        {status !== "authenticated" ? <div className="admin-empty">Sign in with the authorized store-admin account to manage categories.</div>
        : categories.isLoading ? <div className="admin-empty">Loading categories…</div>
        : categories.isError ? <div className="admin-empty">Categories could not be loaded. Check administrator access and try again.</div>
        : rows.length === 0 ? <div className="admin-empty">No categories yet. Add products from the Products section to create category groups.</div>
        : <div className="admin-category-list">{rows.map((category) => <article key={category.name}>
          <span className="admin-category-icon"><IconTag size={18}/></span>
          <div className="admin-category-copy"><b>{category.name}</b><small>{category.productCount} {category.productCount === 1 ? "product" : "products"}</small></div>
          {editing === category.name ? <div className="admin-category-edit"><input aria-label="New category name" autoFocus maxLength={80} value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void save(); if (event.key === "Escape") setEditing(null); }}/><button onClick={() => void save()} disabled={rename.isPending || name.trim().length < 2}><IconCheck size={16}/></button><button onClick={() => setEditing(null)} disabled={rename.isPending}>Cancel</button></div>
          : <button className="admin-category-rename" onClick={() => { setEditing(category.name); setName(category.name); }}><IconEdit size={15}/> Rename</button>}
        </article>)}</div>}
      </section>
      <p className="admin-footnote">Categories are currently stored on products. Renaming a category updates every product assigned to it; empty categories are not stored separately yet.</p>
    </div>
  </main>;
}
