import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { useActionQuery } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconLeaf, IconShoppingBag } from "@tabler/icons-react";

const categoryNames = ["Berries", "Dry Fruits", "Herbal Tea", "Herbs & Seeds", "Honey", "Oils", "Seeds", "Wellness"];
const matchesCategory = (product: { category: string; name: string; badge?: string | null }, selected: string) => {
  const name = product.name.toLowerCase();
  if (product.category === selected) return true;
  switch (selected) {
    case "Herbs": return product.category === "Herbs & Seeds";
    case "Dried Berries": return product.category === "Berries";
    case "Dates": return name.includes("date");
    case "Supplements": return product.category === "Wellness" || product.category === "Supplements";
    case "Seeds": return product.category === "Seeds" || (product.category === "Herbs & Seeds" && /seed|kalonji|malanga/.test(name));
    case "Herbal": return product.category === "Herbal Tea" || product.category === "Herbs & Seeds";
    case "Capsules": return product.category === "Capsules";
    case "Hair Care": return product.category === "Hair Care";
    case "Brows": return product.category === "Brows";
    case "Oils": return product.category === "Oils";
    case "Dry Fruits": return product.category === "Dry Fruits";
    case "Honey": return product.category === "Honey";
    default: return false;
  }
};
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;

export function meta({ params }: { params: { category?: string } }) {
  const name = (params.category ?? "").split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return [{ title: `${name} | Punjab Pansar` }, { name: "description", content: `Explore all ${name} products at Punjab Pansar.` }];
}

export default function CategoryRoute() {
  const { category = "" } = useParams();
  const selected = categoryNames.find((name) => name.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "-") === category.toLowerCase()) ?? category.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  const query = useActionQuery("list-products", {});
  const products = query.data ?? [];
  const filtered = useMemo(() => products.filter((product) => matchesCategory(product, selected)), [products, selected]);
  return <main className="category-page">
    <div className="category-page-top"><Link to="/"><IconArrowLeft size={17}/> Back to home</Link><span><IconLeaf size={16}/> PUNJAB PANSAR</span></div>
    <header className="category-page-heading"><small>SHOP BY CATEGORY</small><h1>{selected}</h1><p>Explore our carefully selected natural essentials.</p><b>{query.isLoading ? "Loading products…" : `${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}</b></header>
    {query.isError ? <div className="category-page-empty">Products couldn't be loaded. Please refresh and try again.</div> : query.isLoading ? <div className="category-page-empty">Finding products for you…</div> : filtered.length === 0 ? <div className="category-page-empty"><IconShoppingBag size={34}/><h2>No products in this category yet</h2><p>We're adding more natural essentials soon.</p><Link to="/">Explore all categories</Link></div> : <div className="category-page-grid">{filtered.map((product) => <article className="category-product-card" key={product.id}><Link to={`/products/${product.id}`} className="category-product-image"><img src={product.image?.startsWith("/") ? "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg" : product.image} alt={product.name} loading="lazy"/>{product.badge && <span>{product.badge}</span>}</Link><div><small>{product.category}</small><h2><Link to={`/products/${product.id}`}>{product.name}</Link></h2><strong>{money(product.price)}</strong>{product.originalPrice && <del>{money(product.originalPrice)}</del>}</div></article>)}</div>}
    <footer className="category-page-footer"><Link to="/">← Continue shopping at Punjab Pansar</Link></footer>
  </main>;
}
