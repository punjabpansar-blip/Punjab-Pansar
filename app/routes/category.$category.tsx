import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { useActionQuery } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconLeaf, IconShoppingBag } from "@tabler/icons-react";

const slugify = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const categoryImages: Record<string, string> = {
  Berries: "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  "Herbal Tea": "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  Wellness: "https://cdn.myikas.com/images/3ce34d9f-30a7-4269-a7bf-b0488b40e5f9/251cc660-854d-425c-8902-fb77dbbda5f3/image_1080.jpg",
  Seeds: "https://images.pexels.com/photos/4110251/pexels-photo-4110251.jpeg",
  Honey: "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg",
  Oils: "https://images.pexels.com/photos/7020055/pexels-photo-7020055.jpeg",
  Herbs: "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg",
  "Dried Berries": "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  Dates: "https://images.pexels.com/photos/5945755/pexels-photo-5945755.jpeg",
  Herbal: "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  Supplements: "https://www.corescorp.com/assets/img/naturtree-visual.png",
  Capsules: "https://cdn.prod.website-files.com/65d39e810a3b747a3a583229/66107e544580eb39eaedd8c2_AdobeStock_255747623caps.png",
  "Hair Care": "https://www.aarogyanutrimix.in/cdn/shop/collections/Hair_Care_Combo_New_AI.png?v=1756196398",
  "Dry Fruits": "https://images.pexels.com/photos/32282191/pexels-photo-32282191.jpeg",
};
const matchesCategory = (product: { category: string; name: string; badge?: string | null }, selected: string) => {
  const name = product.name.toLowerCase();
  if (product.category === selected) return true;
  switch (selected) {
    case "Herbs": return product.category === "Herbs & Seeds" && !/seed|kalonji|malanga/.test(name);
    case "Dried Berries": return product.category === "Berries";
    case "Dates": return name.includes("date");
    case "Supplements": return product.category === "Wellness" || product.category === "Supplements";
    case "Seeds": return product.category === "Seeds" || (product.category === "Herbs & Seeds" && /seed|kalonji|malanga/.test(name));
    case "Herbal": return product.category === "Herbal Tea" || (product.category === "Herbs & Seeds" && !/seed|kalonji|malanga/.test(name));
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
  const query = useActionQuery("list-products", {});
  const products = query.data ?? [];
  const selected = products.map((product) => product.category).find((name) => slugify(name) === category.toLowerCase())
    ?? category.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  const filtered = useMemo(() => products.filter((product) => matchesCategory(product, selected)), [products, selected]);
  const categoryImage = categoryImages[selected] ?? categoryImages.Herbs;
  return <main className="category-page">
    <div className="category-page-top"><Link to="/"><IconArrowLeft size={17}/> Back to home</Link><span><IconLeaf size={16}/> PUNJAB PANSAR</span></div>
    <header className="category-page-heading"><small>SHOP BY CATEGORY</small><h1>{selected}</h1><p>Explore our carefully selected natural essentials.</p><b>{query.isLoading ? "Loading products…" : `${filtered.length} ${filtered.length === 1 ? "product" : "products"}`}</b></header>
    {query.isError ? <div className="category-page-empty">Products couldn't be loaded. Please refresh and try again.</div> : query.isLoading ? <div className="category-page-empty">Finding products for you…</div> : filtered.length === 0 ? <div className="category-page-empty"><IconShoppingBag size={34}/><h2>No products in this category yet</h2><p>We're adding more natural essentials soon.</p><Link to="/">Explore all categories</Link></div> : <div className="category-page-grid">{filtered.map((product) => <article className="category-product-card" key={product.id}><Link to={`/products/${product.id}`} className="category-product-image"><img src={!product.image || product.image.startsWith("/") ? categoryImage : product.image} alt={product.name} loading="lazy"/>{product.badge && <span>{product.badge}</span>}</Link><div><small>{product.category}</small><h2><Link to={`/products/${product.id}`}>{product.name}</Link></h2><strong>{money(product.price)}</strong>{product.originalPrice && <del>{money(product.originalPrice)}</del>}</div></article>)}</div>}
    <footer className="category-page-footer"><Link to="/">← Continue shopping at Punjab Pansar</Link></footer>
  </main>;
}
