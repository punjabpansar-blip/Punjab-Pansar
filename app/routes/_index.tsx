import { useEffect, useMemo, useState } from "react";
import { signOut, useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { appPath } from "@agent-native/core/client/api-path";
import { Link, useLocation } from "react-router";
import { IconArrowRight, IconChevronDown, IconChevronLeft, IconChevronRight, IconHeart, IconLeaf, IconMenu2, IconMinus, IconPackage, IconPlus, IconSearch, IconShieldCheck, IconShoppingBag, IconTruckDelivery, IconUser, IconX } from "@tabler/icons-react";

const images = {
  hero: "https://images.pexels.com/photos/20689437/pexels-photo-20689437.jpeg",
  honey: "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg",
  herbs: "https://images.pexels.com/photos/7829483/pexels-photo-7829483.jpeg",
  berries: "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  oil: "https://images.pexels.com/photos/7020055/pexels-photo-7020055.jpeg",
};
const heroSlides = [
  { image: "https://images.pexels.com/photos/7990484/pexels-photo-7990484.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "A glass jar of golden honey with a wooden honey dipper on a table", eyebrow: "A NATURAL SWEETNESS", title: "Honey, gathered\nwith care.", description: "Explore pure honey varieties chosen for everyday moments.", category: "Honey",  background: "#07592f" },
  { image: "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "Colorful loose leaf teas and spices arranged on wooden spoons", eyebrow: "A MOMENT OF NATURAL CALM", title: "Find your perfect\nherbal tea.", description: "Explore fragrant blends and botanicals for a refreshing pause.", category: "Herbal",  background: "#f5f4d8" },
  { image: "https://images.pexels.com/photos/17604898/pexels-photo-17604898.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "Botanical oil bottles arranged against a green background", eyebrow: "BOTANICAL CARE · PURE AND SIMPLE", title: "Nature's care,\npressed with purpose.", description: "Explore natural oils selected for your everyday rituals.", category: "Oils",  background: "#263d2a" },
  { image: "https://images.pexels.com/photos/32282191/pexels-photo-32282191.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "A natural assortment of dried fruits and nuts", eyebrow: "NATURALLY DELICIOUS · CAREFULLY SELECTED", title: "A little goodness\nin every handful.", description: "Discover naturally delicious dried fruits and berries.", category: "Dry Fruits",  background: "#49341f" },
  { image: "https://images.pexels.com/photos/13787596/pexels-photo-13787596.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "Herbal capsules with fresh green botanicals", eyebrow: "THOUGHTFULLY PICKED FOR YOU", title: "Simple wellness,\nrooted in nature.", description: "Browse everyday wellness essentials from Punjab Pansar.", category: "Supplements",  background: "#28422d" },
  { image: "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg?auto=compress&cs=tinysrgb&w=1800", alt: "A close-up of loose dried herbs and floral botanicals", eyebrow: "PURE · NATURAL · TRUSTED", title: "Bring home the\nherbal tradition.", description: "Find herbs and natural ingredients for your pantry.", category: "Herbs",  background: "#39452c" },
];
const shopCategories = ["Herbs", "Dried Berries", "Dates", "Supplements", "Seeds", "Herbal", "Honey", "Capsules", "Oils", "Dry Fruits", "Hair Care", "Brows"];
const oilsSubcategories = ["Cold Pressed Oil", "Essential Oils", "Premium Oils"];
const navSubcategories: Partial<Record<string, string[]>> = {
  Herbal: ["All Herbal", "Herbal Tea", "Herbal Powders", "Dried Herbs"],
  Oils: ["All Oils", ...oilsSubcategories],
};
const nav = ["Home", "Herbs", "Dried Berries", "Dates", "Supplements", "Seeds", "Herbal", "Honey", "Capsules", "Oils", "Dry Fruits", "Hair Care", "Deals", "Best Selling"];
const categorySliderCategories = nav.filter((item) => item !== "Home" && item !== "Deals" && item !== "Best Selling");
const categoryImages: Record<string, string> = {
  "Herbs & Seeds": "https://cdn-falhf.nitrocdn.com/upigBmgbyhfhVpKiYfgsYNLJhnBxytme/assets/images/optimized/rev-6433ec5/richmondnaturalmed.com/wp-content/uploads/2014/02/Fotolia_40138917_M.jpg",
  Berries: "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  "Herbal Tea": "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  Wellness: "https://cdn.myikas.com/images/3ce34d9f-30a7-4269-a7bf-b0488b40e5f9/251cc660-854d-425c-8902-fb77dbbda5f3/image_1080.jpg",
  Herbs: "https://cdn-falhf.nitrocdn.com/upigBmgbyhfhVpKiYfgsYNLJhnBxytme/assets/images/optimized/rev-6433ec5/richmondnaturalmed.com/wp-content/uploads/2014/02/Fotolia_40138917_M.jpg",
  "Dried Berries": "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  Dates: "https://static-01.daraz.lk/p/55f9445bdc75e1e20e8be9b89ff255f9.jpg",
  Supplements: "https://www.corescorp.com/assets/img/naturtree-visual.png",
  Seeds: "https://forkandfeasts.com/images/large/exploring-inexpensive-high-protein-foods-legumes-assortment.webp",
  Herbal: "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  Honey: "https://ecolbee.com/wp-content/uploads/2024/11/local-honey-9061428_1280.png",
  Capsules: "https://cdn.prod.website-files.com/65d39e810a3b747a3a583229/66107e544580eb39eaedd8c2_AdobeStock_255747623caps.png",
  Oils: "https://herbalstems.co.uk/cdn/shop/files/BlackSeeds.jpg?v=1783100390&width=1000",
  "Dry Fruits": "https://andhapansari.com/media/home_banners/Andha_Pansari_Dryfruits.png",
  "Hair Care": "https://www.aarogyanutrimix.in/cdn/shop/collections/Hair_Care_Combo_New_AI.png?v=1756196398",
  Brows: "https://www.aarogyanutrimix.in/cdn/shop/collections/Hair_Care_Combo_New_AI.png?v=1756196398",
};
const imageFor = (category: string) => {
  if (categoryImages[category]) return categoryImages[category];
  const value = category.toLowerCase();
  if (/spice|masala/.test(value)) return "https://images.pexels.com/photos/4198019/pexels-photo-4198019.jpeg";
  if (/powder/.test(value)) return "https://images.pexels.com/photos/4110251/pexels-photo-4110251.jpeg";
  if (/oil/.test(value)) return images.oil;
  if (/honey/.test(value)) return images.honey;
  if (/tea/.test(value)) return "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg";
  if (/berry|date|fruit/.test(value)) return images.berries;
  if (/supplement|wellness|capsule/.test(value)) return "https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg";
  if (/seed/.test(value)) return "https://images.pexels.com/photos/4110251/pexels-photo-4110251.jpeg";
  return images.herbs;
};
const matchesCategory = (product: { category: string; name: string; badge?: string | null }, selected: string) => {
  const name = product.name.toLowerCase();
  if (product.category === selected) return true;
  switch (selected) {
    case "Herbs": return product.category === "Herbs & Seeds";
    case "Dried Berries": return product.category === "Berries";
    case "Dates": return name.includes("date");
    case "Supplements": return product.category === "Wellness" || product.category === "Supplements";
    case "Seeds": return product.category === "Seeds" || (product.category === "Herbs & Seeds" && /seed|kalonji|malanga/.test(name));
    case "Herbal":
    case "All Herbal": return product.category === "Herbal Tea" || product.category === "Herbs & Seeds";
    case "Herbal Tea": return product.category === "Herbal Tea";
    case "Herbal Powders": return product.category === "Herbs & Seeds" && /powder/.test(name);
    case "Dried Herbs": return product.category === "Herbs & Seeds" && /leaf|leaves|dried/.test(name);
    case "Capsules": return product.category === "Capsules";
    case "Hair Care": return product.category === "Hair Care";
    case "Brows": return product.category === "Brows";
    case "Oils":
    case "All Oils": return product.category === "Oils";
    case "Cold Pressed Oil": return product.category === "Oils" && /cold[ -]pressed/.test(name);
    case "Essential Oils": return product.category === "Oils" && /essential/.test(name);
    case "Premium Oils": return product.category === "Oils" && /premium/.test(name);
    case "Dry Fruits": return product.category === "Dry Fruits";
    case "Honey": return product.category === "Honey";
    case "Best Selling": return /best[ -]?seller/i.test(product.badge ?? "");
    default: return true;
  }
};
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;

export function meta() { return [{ title: "Punjab Pansar | Nature's goodness, delivered" }, { name: "description", content: "Shop natural herbs, honey, oils and more." }]; }

export default function HomeRoute() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [panel, setPanel] = useState<"cart" | "checkout" | "orders" | null>(null);
  const [menu, setMenu] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [heroSlide, setHeroSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [shoppingMood, setShoppingMood] = useState("Everyday wellness");
  const [notice, setNotice] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const location = useLocation();
  const { status: sessionStatus } = useSession();
  const isAuthenticated = sessionStatus === "authenticated";
  const requestSignIn = () => window.location.assign(appPath("/sign-in"));
  useEffect(() => {
    if (carouselPaused) return;
    const interval = window.setInterval(() => setHeroSlide((current) => (current + 1) % heroSlides.length), 5000);
    return () => window.clearInterval(interval);
  }, [carouselPaused]);
  useEffect(() => {
    if (location.state?.openCart && isAuthenticated) setPanel("cart");
    const linkedCategory = new URLSearchParams(location.search).get("category");
    if (linkedCategory && (shopCategories.includes(linkedCategory) || Object.values(navSubcategories).flat().includes(linkedCategory) || oilsSubcategories.includes(linkedCategory) || linkedCategory === "Deals")) {
      setCategory(linkedCategory);
      requestAnimationFrame(() => document.getElementById("shop")?.scrollIntoView());
    }
  }, [location.state, location.search, isAuthenticated]);
  const productsQuery = useActionQuery("list-products", {});
  const cartQuery = useActionQuery("list-cart", {}, { enabled: isAuthenticated });
  const ordersQuery = useActionQuery("list-orders", {}, { enabled: panel === "orders" && isAuthenticated });
  const addItem = useActionMutation("create-cart-item", { onSuccess: () => setNotice("Added to your cart"), onError: (error) => setNotice(error.message) });
  const updateItem = useActionMutation("update-cart-item", { onError: (error) => setNotice(error.message) });
  const deleteItem = useActionMutation("delete-cart-item", { method: "DELETE", onError: (error) => setNotice(error.message) });
  const order = useActionMutation("create-order", { onSuccess: (result) => { setPanel(null); setNotice(`Order ${result.orderId.slice(0, 8)} placed successfully!`); setCustomerName(""); setPhone(""); setAddress(""); }, onError: (error) => setNotice(error.message) });
  const products = productsQuery.data ?? [];
  const renderProductCard = (product: (typeof products)[number]) => <article className="product-card" key={product.id}><div className="product-image"><Link className="product-image-link" to={`/products/${product.id}`} aria-label={`View ${product.name}`}><img src={product.image.startsWith("/") ? imageFor(product.category) : product.image} alt={product.name}/>{product.badge && <span className="product-badge">{product.badge}</span>}</Link><button className="quick-add" onClick={() => isAuthenticated ? addItem.mutate({ productId: product.id, quantity: 1 }) : requestSignIn()} disabled={addItem.isPending}>ADD TO CART <IconPlus size={16}/></button></div><div className="product-info"><small>{product.category}</small><h3><Link to={`/products/${product.id}`}>{product.name}</Link></h3><div className="price"><b>{money(product.price)}</b>{product.originalPrice && <del>{money(product.originalPrice)}</del>}</div><button className="mobile-add" onClick={() => isAuthenticated ? addItem.mutate({ productId: product.id, quantity: 1 }) : requestSignIn()}>+ Add to cart</button></div></article>;
  const productShelves = [
    { title: "Herbal Pantry", kicker: "ROOTED IN TRADITION", category: "Herbal", items: products.filter((product) => ["Herbs", "Herbs & Seeds", "Herbal", "Herbal Tea"].includes(product.category)) },
    { title: "Seeds & Botanicals", kicker: "NATURAL SEEDS · EVERYDAY ESSENTIALS", category: "Seeds", items: products.filter((product) => product.category === "Seeds" || (product.category === "Herbs & Seeds" && /seed|kalonji|malanga/.test(product.name.toLowerCase()))) },
    { title: "Pure Honey", kicker: "GOLDEN GOODNESS", category: "Honey", items: products.filter((product) => product.category === "Honey") },
    { title: "Dried Berries", kicker: "NATURALLY DELICIOUS", category: "Dried Berries", items: products.filter((product) => product.category === "Berries" || product.category === "Dried Berries") },
    { title: "Dates & Dry Fruits", kicker: "A PANTRY FAVOURITE", category: "Dry Fruits", items: products.filter((product) => product.category === "Dry Fruits") },
    { title: "Oils & Wellness", kicker: "EVERYDAY NATURAL CARE", category: "Oils", items: products.filter((product) => product.category === "Oils" || product.category === "Wellness" || product.category === "Capsules") },
  ].filter((shelf) => shelf.items.length > 0);
  const cart = cartQuery.data ?? [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const filtered = useMemo(() => products.filter((product) => (category === "All" || (category === "Deals" ? !!product.originalPrice : matchesCategory(product, category))) && product.name.toLowerCase().includes(search.toLowerCase())), [products, category, search]);
  const chooseCategory = (value: string) => { setCategory(value === "Home" ? "All" : value); setCategoryOpen(false); setOpenSubmenu(null); setMenu(false); if (value !== "Home") document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); else document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" }); };

  return <div className="storefront">
    <div className="announcement"><span>WELCOME TO PUNJAB PANSAR</span><strong>Free shipping on orders over Rs. 2,000</strong><span>Natural goodness, delivered to your door</span></div>
    <header className="store-header">
      <button className="mobile-menu icon-button" onClick={() => setMenu(!menu)} aria-label="Open menu"><IconMenu2 /></button>
      <button className="brand" onClick={() => chooseCategory("Home")} aria-label="Punjab Pansar home"><img className="brand-logo" src="https://raw.githubusercontent.com/punjabpansar-blip/Punjab-Pansar/main/public/logo.png" alt="" /><span className="brand-name"><span className="brand-top">PUNJAB</span><strong className="brand-bottom">PANSAR</strong><small>THE NATURAL STORE</small></span></button>
      <div className="search-box"><IconSearch size={20}/><input value={search} onChange={(e) => { setSearch(e.target.value); setCategory("All"); }} onKeyDown={(e) => { if (e.key === "Enter") document.getElementById("shop")?.scrollIntoView({behavior:"smooth"}); }} placeholder="Search for products..." aria-label="Search products"/><button onClick={() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" })}>SEARCH</button></div>
      <div className="header-actions"><button className="account-button" onClick={() => isAuthenticated ? setPanel("orders") : requestSignIn()}><IconUser size={24} stroke={1.5}/><span><small>{isAuthenticated ? "WELCOME BACK" : "YOUR ACCOUNT"}</small><b>{isAuthenticated ? "My Account" : "Sign in"}</b></span></button><button className="cart-button" onClick={() => isAuthenticated ? setPanel("cart") : requestSignIn()} aria-label={`Shopping cart, ${count} items`}><span className="bag-wrap"><IconShoppingBag size={25} stroke={1.5}/><i>{count}</i></span><span><small>YOUR CART</small><b>{money(total)}</b></span></button></div>
    </header>
    <div className="mobile-search"><IconSearch size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search for products..." aria-label="Search products"/></div>
    <nav className={`navigation ${menu ? "open" : ""}`}><div className="nav-inner"><div className="browse-wrap"><button className="browse" onClick={() => setCategoryOpen(!categoryOpen)} aria-expanded={categoryOpen}><IconMenu2 size={19}/> BROWSE CATEGORIES <IconChevronDown size={15}/></button>{categoryOpen && <div className="browse-dropdown">{shopCategories.map((item) => <div className="browse-category" key={item}><button onClick={() => chooseCategory(item)}>{item}<IconArrowRight size={14}/></button>{item === "Oils" && <div className="browse-subcategories">{oilsSubcategories.map((subcategory) => <button key={subcategory} onClick={() => chooseCategory(subcategory)}>{subcategory}<IconArrowRight size={13}/></button>)}</div>}</div>)}</div>}</div><div className="nav-links">{nav.map((item) => <button key={item} className={category === item || navSubcategories[item]?.includes(category) || (item === "Home" && category === "All") ? "active" : ""} onClick={() => navSubcategories[item] ? setOpenSubmenu(openSubmenu === item ? null : item) : chooseCategory(item)} aria-expanded={navSubcategories[item] ? openSubmenu === item : undefined}>{item}{navSubcategories[item] && <IconChevronDown size={12}/>}</button>)}</div><span className="nav-help">Need help? <b>We're here for you</b></span></div>{openSubmenu && <div className="nav-submenu-panel">{navSubcategories[openSubmenu]?.map((subcategory) => <button key={subcategory} onClick={() => chooseCategory(subcategory)}>{subcategory}<IconArrowRight size={14}/></button>)}</div>}</nav>
    <section className="hero hero-carousel" aria-label="Featured Punjab Pansar products" aria-roledescription="carousel" onMouseEnter={() => setCarouselPaused(true)} onMouseLeave={() => setCarouselPaused(false)} onFocus={() => setCarouselPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setCarouselPaused(false); }}><div className="hero-track" style={{ transform: `translateX(-${heroSlide * 100}%)` }}>{heroSlides.map((slide, index) => <article className="hero-slide" key={slide.title} aria-hidden={index !== heroSlide} aria-roledescription="slide" aria-label={`${index + 1} of ${heroSlides.length}: ${slide.title}`} style={{ backgroundColor: slide.background }}><img className="hero-slide-image" src={slide.image} alt={slide.alt}/>{index === heroSlide && <div className="hero-slide-copy"><div className="eyebrow"><span/> {slide.eyebrow}</div><h1>{slide.title.split("\n").map((line, lineIndex) => <span key={line}>{lineIndex > 0 && <br/>}{lineIndex === 1 ? <em>{line}</em> : line}</span>)}</h1><p>{slide.description}</p><button className="hero-cta" onClick={() => chooseCategory(slide.category)}>SHOP {slide.category.toUpperCase()} <IconArrowRight size={18}/></button></div>}</article>)}</div><button className="hero-control hero-previous" onClick={() => setHeroSlide((current) => (current + heroSlides.length - 1) % heroSlides.length)} aria-label="Previous slide"><IconChevronLeft size={21}/></button><button className="hero-control hero-next" onClick={() => setHeroSlide((current) => (current + 1) % heroSlides.length)} aria-label="Next slide"><IconChevronRight size={21}/></button><div className="hero-pagination" aria-label="Choose slide">{heroSlides.map((slide, index) => <button key={slide.title} className={index === heroSlide ? "active" : ""} onClick={() => setHeroSlide(index)} aria-label={`Show slide ${index + 1}: ${slide.title}`} aria-current={index === heroSlide ? "true" : undefined}/>)}</div><span className="hero-counter">{String(heroSlide + 1).padStart(2, "0")} <i/> {String(heroSlides.length).padStart(2, "0")}</span></section>
    <section className="mood-finder" aria-label="Find natural essentials"><div className="mood-finder-heading"><span className="section-kicker">A MORE NATURAL EVERYDAY</span><h2>What are you looking for today?</h2><p>Choose what matters to you and explore a thoughtful collection.</p></div><div className="mood-options">{[{label:"Everyday wellness",category:"Supplements"},{label:"Herbal goodness",category:"Herbs"},{label:"Natural beauty",category:"Hair Care"},{label:"Pantry essentials",category:"Dry Fruits"},{label:"Pure oils",category:"Oils"},{label:"Honey & sweetness",category:"Honey"}].map((item) => <button type="button" key={item.label} className={shoppingMood === item.label ? "selected" : ""} onClick={() => { setShoppingMood(item.label); setCategory(item.category); }}>{item.label}</button>)}</div><div className="mood-suggestion"><span className="mood-sparkle"><IconLeaf size={19}/></span><span><b>Explore {shoppingMood}</b><small>Thoughtfully selected natural products from Punjab Pansar.</small></span><button type="button" onClick={() => { document.getElementById("shop")?.scrollIntoView({behavior:"smooth"}); }}>Explore collection <IconArrowRight size={15}/></button></div></section>
    
    <section className="section categories-section"><div className="section-top"><div><span className="section-kicker">A LITTLE CLOSER TO NATURE</span><h2>Top Categories<span>.</span></h2><p>Explore every category and find the natural essentials you need.</p></div><button className="text-link" onClick={() => chooseCategory("All")}>VIEW ALL PRODUCTS <IconArrowRight size={16}/></button></div><div className="category-marquee" aria-label="Shop all categories"><div className="category-marquee-track">{[...categorySliderCategories, ...categorySliderCategories].map((name, index) => { const productCount = products.filter((product) => matchesCategory(product, name)).length; const slug = encodeURIComponent(name.toLowerCase().replace(/&/g, "and").replace(/\s+/g, "-")); return <Link className="category-card category-card--catalog" key={`${name}-${index}`} to={`/category/${slug}`} aria-label={`Shop ${name}, ${productCount} products`}><img src={imageFor(name)} alt={`${name} natural products`} loading={index < categorySliderCategories.length ? "eager" : "lazy"} decoding="async" fetchPriority={index === 0 ? "high" : "auto"} onError={(event) => { const image = event.currentTarget; image.onerror = null; image.src = "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg?auto=compress&cs=tinysrgb&w=900"; }}/><span className="category-text category-catalog-text"><b>{name}</b><small>{productCount} {productCount === 1 ? "product" : "products"}</small></span></Link>; })}</div></div></section>
    <section className="benefits"><div><IconTruckDelivery/><span><b>Nationwide Delivery</b><small>Delivered across Pakistan</small></span></div><div><IconLeaf/><span><b>Nature's Best</b><small>Carefully sourced products</small></span></div><div><IconShieldCheck/><span><b>Quality You Can Trust</b><small>Goodness in every order</small></span></div><div><IconPackage/><span><b>Cash on Delivery</b><small>Shop with peace of mind</small></span></div></section>
    <div className="collection-shelves">{productShelves.map((shelf) => <section className="section collection-shelf" key={shelf.title}><div className="section-top"><div><span className="section-kicker">{shelf.kicker}</span><h2>{shelf.title}<span>.</span></h2></div><button className="text-link" onClick={() => chooseCategory(shelf.category)}>VIEW COLLECTION <IconArrowRight size={16}/></button></div><div className="product-grid">{shelf.items.slice(0, 4).map(renderProductCard)}</div></section>)}</div>
    <section id="shop" className="section products-section"><div className="section-top product-heading"><div><span className="section-kicker">THOUGHTFULLY PICKED FOR YOU</span><h2>{category === "All" ? "Everyday goodness" : category}<span>.</span></h2><p>{search ? `Search results for “${search}”` : "A little nature goes a long way."}</p></div><div className="product-tabs">{["All", ...shopCategories, "Deals"].map(tab => <button key={tab} className={category === tab ? "selected" : ""} onClick={() => setCategory(tab)}>{tab === "All" ? "View all" : tab}</button>)}</div></div>
      {productsQuery.isError ? <div className="empty-state">We couldn't load products. Please try again.</div> : productsQuery.isLoading ? <div className="empty-state">Finding the best of nature for you...</div> : filtered.length === 0 ? <div className="empty-state">No products found. Try a different search or category.</div> : <div className="product-grid">{filtered.map(renderProductCard)}</div>}
    </section>
    <section className="story"><div><span className="section-kicker">THE PUNJAB PANSAR PROMISE</span><h2>From nature, with care.</h2><p>Bringing you traditional goodness and natural essentials for a more wholesome everyday.</p><button onClick={() => chooseCategory("All")}>DISCOVER OUR PRODUCTS <IconArrowRight size={17}/></button></div></section>
    <footer><div className="footer-grid"><div><div className="footer-brand"><IconLeaf/> PUNJAB <b>PANSAR</b></div><p>Your destination for natural goodness, carefully selected for your everyday wellbeing.</p></div><div><b>EXPLORE</b><button onClick={() => chooseCategory("Herbs & Seeds")}>Herbs & Seeds</button><button onClick={() => chooseCategory("Honey")}>Pure Honey</button><button onClick={() => chooseCategory("Oils")}>Natural Oils</button></div><div><b>CUSTOMER CARE</b><button onClick={() => isAuthenticated ? setPanel("orders") : requestSignIn()}>My Orders</button><button onClick={() => isAuthenticated ? setPanel("cart") : requestSignIn()}>Shopping Cart</button>{isAuthenticated && <button onClick={() => signOut()}>Sign out</button>}</div><div><b>HERE TO HELP</b><p>Questions about your order?<br/>We're here to help you shop naturally.</p><a href="https://wa.me/923008720060" target="_blank" rel="noreferrer">Chat with us on WhatsApp ↗</a></div></div><div className="footer-bottom">© 2026 Punjab Pansar. All rights reserved. <span>MADE FOR A MORE NATURAL EVERYDAY</span></div></footer>
    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><IconX size={16}/></button></div>}
    {panel && <div className="drawer-backdrop" onClick={() => setPanel(null)}><aside className="drawer" onClick={(e) => e.stopPropagation()}><div className="drawer-title"><div><span className="section-kicker">PUNJAB PANSAR</span><h2>{panel === "cart" ? "Your cart" : panel === "checkout" ? "Checkout" : "My account"}</h2></div><button onClick={() => setPanel(null)} aria-label="Close"><IconX/></button></div>{panel === "cart" && <><div className="drawer-content">{cart.length === 0 ? <div className="drawer-empty"><IconShoppingBag size={40}/><h3>Your cart is empty</h3><p>Discover something good for you.</p><button onClick={() => {setPanel(null); chooseCategory("All");}}>EXPLORE PRODUCTS</button></div> : cart.map(item => <div className="cart-line" key={item.id}><img src={imageFor(item.category)} alt=""/><div><b>{item.name}</b><span>{money(item.price)}</span><div className="quantity"><button aria-label="Decrease quantity" onClick={() => item.quantity === 1 ? deleteItem.mutate({id:item.id}) : updateItem.mutate({id:item.id, quantity:item.quantity - 1})}><IconMinus size={14}/></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => updateItem.mutate({id:item.id, quantity:item.quantity + 1})}><IconPlus size={14}/></button></div></div><button className="remove" onClick={() => deleteItem.mutate({id:item.id})} aria-label="Remove item"><IconX size={17}/></button></div>)}</div>{cart.length > 0 && <div className="drawer-bottom"><div><span>Subtotal</span><b>{money(total)}</b></div><p>Shipping details are confirmed after your order.</p><button onClick={() => setPanel("checkout")}>PROCEED TO CHECKOUT <IconArrowRight size={17}/></button></div>}</>}
    {panel === "checkout" && <form className="checkout-form" onSubmit={(e) => {e.preventDefault(); order.mutate({customerName, phone, address});}}><p>Enter your delivery details. Payment is cash on delivery.</p><label>Full name<input required minLength={2} value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Your full name"/></label><label>Phone number<input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="03XX XXXXXXX"/></label><label>Delivery address<textarea required minLength={10} value={address} onChange={e => setAddress(e.target.value)} placeholder="House, street, area and city"/></label><div className="checkout-total"><span>Order subtotal</span><b>{money(total)}</b></div><p>Cash on delivery · Shipping details confirmed after ordering</p><button className="place-order" disabled={order.isPending}>{order.isPending ? "PLACING ORDER..." : "PLACE ORDER"}</button><button type="button" className="back-link" onClick={() => setPanel("cart")}>← Back to cart</button></form>}
    {panel === "orders" && <div className="drawer-content orders"><h3>Your orders</h3>{ordersQuery.isLoading ? <p>Loading your orders...</p> : ordersQuery.isError ? <p>Could not load your orders.</p> : !ordersQuery.data?.length ? <p>You haven't placed any orders yet.</p> : ordersQuery.data.map(item => <div className="order-card" key={item.id}><div><b>Order #{item.id.slice(0, 8)}</b><span>{item.status}</span></div><p>{item.items.map(x => `${x.quantity} × ${x.name}`).join(", ")}</p><strong>{money(item.total)}</strong></div>)}<button className="signout" onClick={() => signOut()}>Sign out</button></div>}</aside></div>}
  </div>;
}
