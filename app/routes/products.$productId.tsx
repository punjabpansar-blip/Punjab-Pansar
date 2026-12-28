import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router";
import { appPath } from "@agent-native/core/client/api-path";
import { useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconArrowRight, IconCheck, IconChevronDown, IconLeaf, IconMinus, IconPlus, IconShieldCheck, IconShoppingBag, IconTruckDelivery } from "@tabler/icons-react";

const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
type ProductContent = { description: string; subtitle: string; highlights: string[]; benefits: string[]; howToUse: string; ingredients: string; storage: string; precautions: string; faq: { question: string; answer: string }[]; bundleOffers: { enabled: boolean; prices: Record<number, number | null> } };
function readProductContent(raw: string): ProductContent {
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object" && value.version === 1) return {
      description: String(value.description ?? ""), subtitle: String(value.subtitle ?? ""),
      highlights: Array.isArray(value.highlights) ? value.highlights : [],
      benefits: Array.isArray(value.benefits) ? value.benefits : [],
      howToUse: String(value.howToUse ?? ""), ingredients: String(value.ingredients ?? ""),
      storage: String(value.storage ?? ""), precautions: String(value.precautions ?? ""),
      faq: Array.isArray(value.faq) ? value.faq : [],
      bundleOffers: { enabled: Boolean(value.bundleOffers?.enabled), prices: { 1: value.bundleOffers?.prices?.[1] == null ? null : Number(value.bundleOffers.prices[1]), 2: value.bundleOffers?.prices?.[2] == null ? null : Number(value.bundleOffers.prices[2]), 3: value.bundleOffers?.prices?.[3] == null ? null : Number(value.bundleOffers.prices[3]) } },
    };
  } catch {}
  return { description: raw, subtitle: "", highlights: [], benefits: [], howToUse: "", ingredients: "", storage: "", precautions: "", faq: [], bundleOffers: { enabled: false, prices: { 1: null, 2: null, 3: null } } };
}
const shopCategory = (category: string) => category === "Berries" ? "Dried Berries" : category === "Herbs & Seeds" ? "Herbs" : category === "Herbal Tea" ? "Herbal" : category === "Wellness" ? "Supplements" : category;
const categoryImage: Record<string, string> = {
  Honey: "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg",
  Berries: "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  "Dried Berries": "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg",
  Dates: "https://images.pexels.com/photos/5945755/pexels-photo-5945755.jpeg",
  "Dry Fruits": "https://images.pexels.com/photos/32282191/pexels-photo-32282191.jpeg",
  Oils: "https://images.pexels.com/photos/7020055/pexels-photo-7020055.jpeg",
  Wellness: "https://www.corescorp.com/assets/img/naturtree-visual.png",
  Supplements: "https://www.corescorp.com/assets/img/naturtree-visual.png",
  Capsules: "https://cdn.prod.website-files.com/65d39e810a3b747a3a583229/66107e544580eb39eaedd8c2_AdobeStock_255747623caps.png",
  Seeds: "https://forkandfeasts.com/images/large/exploring-inexpensive-high-protein-foods-legumes-assortment.webp",
  Herbs: "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg",
  "Herbs & Seeds": "https://images.pexels.com/photos/6694193/pexels-photo-6694193.jpeg",
  Herbal: "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  "Herbal Tea": "https://images.pexels.com/photos/28513379/pexels-photo-28513379.jpeg",
  "Hair Care": "https://www.aarogyanutrimix.in/cdn/shop/collections/Hair_Care_Combo_New_AI.png?v=1756196398",
};

export function meta() {
  return [
    { title: "Natural Product | Punjab Pansar" },
    { name: "description", content: "Shop natural wellness products at Punjab Pansar." },
  ];
}

export default function ProductDetailRoute() {
  const { productId = "" } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedBundle, setSelectedBundle] = useState(1);
  const [notice, setNotice] = useState("");
  const [orderDetails, setOrderDetails] = useState({ name: "", phone: "", city: "", address: "", email: "" });
  const [giftBox, setGiftBox] = useState(false);
  const [discountCode, setDiscountCode] = useState("");
  const [discountNotice, setDiscountNotice] = useState("");
  const [reviewDraft, setReviewDraft] = useState({ name: "", email: "", website: "", rating: "5", review: "" });
  const [rememberReviewDetails, setRememberReviewDetails] = useState(false);
  useEffect(() => { try { const saved = localStorage.getItem("punjab-pansar-review-details"); if (saved) { const parsed = JSON.parse(saved); setReviewDraft((current) => ({ ...current, name: String(parsed.name ?? ""), email: String(parsed.email ?? ""), website: String(parsed.website ?? "") })); setRememberReviewDetails(true); } } catch {} }, []);
  const [orderNotice, setOrderNotice] = useState("");
  const createCodOrder = useActionMutation<{ orderId: string; total: number; status: string }, { productId: string; quantity: number; customerName: string; phone: string; city: string; address: string; email: string; giftBox: boolean }>("create-product-order", {
    onSuccess: (result) => { setOrderNotice(`Order #${result.orderId.slice(0, 8).toUpperCase()} received. Our team will contact you to confirm delivery.`); setOrderDetails({ name: "", phone: "", city: "", address: "", email: "" }); setGiftBox(false); },
    onError: (error) => setOrderNotice(error.message),
  });
  const createReview = useActionMutation<{ id: string; status: string; message: string }, { productId: string; customerName: string; email: string; website: string; rating: number; review: string }>("create-product-review", {
    onSuccess: (result) => { setNotice(result.message); setReviewDraft({ name: "", email: "", rating: "5", review: "" }); },
    onError: (error) => setNotice(error.message),
  });
  const reviewsQuery = useActionQuery<{ id: string; customerName: string; rating: number; review: string; createdAt: string }[]>("list-product-reviews", { productId }, { enabled: Boolean(productId) });
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const productQuery = useActionQuery("get-product", { id: productId }, { enabled: Boolean(productId) });
  const salesQuery = useActionQuery<{ soldCount: number }>("get-product-sales", { productId }, { enabled: Boolean(productId), refetchInterval: 30000 });
  const productsQuery = useActionQuery("list-products", {});
  const addToCart = useActionMutation("create-cart-item", {
    onSuccess: () => setNotice("Added to your cart."),
    onError: (error) => setNotice(error.message),
  });
  const product = productQuery.data;
  const image = product ? (product.image.startsWith("/") ? (categoryImage[product.category] ?? categoryImage.Herbs) : product.image) : "";
  const related = (productsQuery.data ?? []).filter((item) => item.id !== productId).slice(0, 4);
  const content = product ? readProductContent(product.description ?? "") : null;
  const bundleEnabled = Boolean(content?.bundleOffers.enabled);
  const bundleBaseTotal = (count: number) => (product?.price ?? 0) * count;
  const bundleFinalTotal = (count: number) => content?.bundleOffers.prices[count] ?? bundleBaseTotal(count);
  const bundleDiscount = (count: number) => bundleBaseTotal(count) > 0 ? Math.max(0, Math.round((1 - bundleFinalTotal(count) / bundleBaseTotal(count)) * 100)) : 0;
  const selectedTotal = bundleEnabled && quantity <= 3 ? bundleFinalTotal(quantity) : (product?.price ?? 0) * quantity;
  const faq = content?.faq.length ? content.faq : [{ question: "How do I place an order?", answer: "Select your quantity, add the product to your cart, and complete checkout with your delivery details." }, { question: "Do you deliver across Pakistan?", answer: "Nationwide delivery is available." }, { question: "Can I pay when my order arrives?", answer: "Cash on delivery is available." }];
  const requestSignIn = () => window.location.assign(appPath("/sign-in"));
  const sendCodOrder = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!product) return; setOrderNotice(""); try { await createCodOrder.mutateAsync({ productId: product.id, quantity, customerName: orderDetails.name, phone: orderDetails.phone, city: orderDetails.city, address: orderDetails.address, email: orderDetails.email, giftBox }); } catch (error) { setOrderNotice(error instanceof Error ? error.message : "Your order could not be placed. Please try again."); } };
  const sendReview = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!product) return; setNotice(""); try { if (rememberReviewDetails) localStorage.setItem("punjab-pansar-review-details", JSON.stringify({ name: reviewDraft.name, email: reviewDraft.email, website: reviewDraft.website })); else localStorage.removeItem("punjab-pansar-review-details"); await createReview.mutateAsync({ productId: product.id, customerName: reviewDraft.name, email: reviewDraft.email, website: reviewDraft.website, rating: Number(reviewDraft.rating), review: reviewDraft.review }); } catch (error) { setNotice(error instanceof Error ? error.message : "Your review could not be submitted."); } };

  return <div className="detail-page">
    <div className="detail-promo"><span>PURE • NATURAL • TRUSTED</span><strong>Free shipping on orders over Rs. 2,500</strong></div>
    <header className="detail-header"><Link to="/" className="detail-brand" aria-label="Punjab Pansar home"><span className="detail-brand-mark"><IconLeaf size={23}/></span><span><b>PUNJAB</b><strong>PANSAR</strong><small>THE NATURAL STORE</small></span></Link><Link to="/" className="detail-back"><IconArrowLeft size={16}/> BACK TO SHOP</Link><Link to="/" state={{ openCart: true }} className="detail-cart" aria-label="Open cart"><IconShoppingBag size={22}/><span>Cart</span></Link></header>
    <main>
      <div className="detail-breadcrumb"><Link to="/">Home</Link><span>/</span><Link to="/">Shop</Link><span>/</span><span>{product?.name ?? "Product"}</span></div>
      {productQuery.isLoading ? <div className="detail-loading"><div/><div><i/><i/><i/></div></div> : productQuery.isError || !product ? <div className="detail-not-found"><IconLeaf size={34}/><h1>Product not found</h1><p>This product may have been moved or is no longer available.</p><Link to="/">RETURN TO SHOP <IconArrowRight size={16}/></Link></div> : <>
        <section className="detail-main">
          <div className="detail-gallery"><div className="detail-main-image"><img src={image} alt={product.name}/>{product.badge && <span className="detail-image-badge">{product.badge}</span>}<button className="detail-zoom" aria-label="Product image">+</button></div><div className="detail-thumbnails"><button className="active" aria-label="View product image"><img src={image} alt=""/></button></div><span className="gallery-note">PRODUCT IMAGE FOR ILLUSTRATION</span></div>
          <section className="detail-buy"><div className="detail-category">{product.category.toUpperCase()} <span>•</span> PUNJAB PANSAR</div><h1>{product.name}</h1><p className="detail-subtitle">{content?.subtitle || "Carefully selected natural goodness for your everyday."}</p><div className="detail-price"><strong>{money(selectedTotal / quantity)}</strong>{product.originalPrice && <del>{money(product.originalPrice)}</del>}{product.originalPrice && <span>SALE</span>}</div><p className="detail-tax">Inclusive of all taxes</p><div className="detail-stock"><span/><b>In stock</b><span className="detail-stock-note">Ready to dispatch</span></div>
            {bundleEnabled && <section className="detail-bundle-offers" aria-label="Buy more save more"><div className="detail-bundle-heading"><span>BUY MORE, SAVE MORE</span><small>Choose your best deal</small></div><div className="detail-bundle-grid">{[1,2,3].map((count) => { const original = bundleBaseTotal(count); const finalPrice = bundleFinalTotal(count); const discount = bundleDiscount(count); const tag = count === 2 ? "MOST POPULAR" : count === 3 ? "BEST VALUE" : ""; return <button type="button" key={count} className={`detail-bundle-card ${selectedBundle === count ? "selected" : ""}`} onClick={() => { setSelectedBundle(count); setQuantity(count); }}><span className="detail-bundle-tag">{tag || " "}</span><b>Buy {count}</b><small>{count === 1 ? "Regular price" : discount > 0 ? `Save ${discount}%` : "Bundle price"}</small><strong>{money(finalPrice / count)} <small>each</small></strong>{count > 1 && <del>{money(original)}</del>}<em>{money(finalPrice)} total</em></button>; })}</div></section>}
            <div className="detail-stock-alert"><b>⚠️ Hurry! Limited stock — order soon</b><div className="detail-stock-meter"><span/></div></div>
            {selectedTotal >= 2500 ? <div className="detail-delivery-unlocked">🎉 Congrats! You've unlocked <strong>FREE delivery</strong></div> : <div className="detail-delivery-unlocked">🎉 Add <strong>{money(2500 - selectedTotal)}</strong> more to unlock <strong>FREE delivery</strong></div>}
            <div className="detail-live-total">Your total: <strong>{money(selectedTotal)}</strong></div>
            <div className="detail-quantity-row"><span>Quantity</span><div className="detail-quantity"><button type="button" onClick={() => { const next = Math.max(1, quantity - 1); setQuantity(next); if (bundleEnabled) setSelectedBundle(next <= 3 ? next : 0); }} aria-label="Decrease quantity"><IconMinus size={15}/></button><span>{quantity}</span><button type="button" onClick={() => { const next = Math.min(99, quantity + 1); setQuantity(next); if (bundleEnabled) setSelectedBundle(next <= 3 ? next : 0); }} aria-label="Increase quantity"><IconPlus size={15}/></button></div></div>
            <button className="detail-add" onClick={() => isAuthenticated ? addToCart.mutate({ productId: product.id, quantity }) : requestSignIn()} disabled={addToCart.isPending}>{addToCart.isPending ? "ADDING TO CART…" : "ADD TO CART"}<IconShoppingBag size={18}/></button>
            {notice && <p className="detail-cart-inline-notice" role="status">{notice}</p>}
            <a className="detail-buy-now" href="#cod-order"><span>BUY NOW</span><small>Cash on delivery · Pay when you receive</small></a>
            <a className="detail-whatsapp" href={`https://wa.me/923008720060?text=${encodeURIComponent(`I want to order ${product.name} (Qty: ${quantity}, Total: ${money(selectedTotal)})`)}` } target="_blank" rel="noreferrer">ORDER ON WHATSAPP</a>
            <button type="button" className="detail-parcel-check" onClick={() => setNotice("Open and check your parcel before paying the courier, where the courier service permits inspection.")}>📦 Open &amp; check your parcel before you pay</button>
            <div className="detail-trust-icons"><div><span>💵</span><b>Cash on Delivery</b></div><div><span>🚚</span><b>Fast Shipping</b></div><div><span>↩️</span><b>7-Day Easy Return</b></div><div><span>🌿</span><b>100% Organic</b></div></div>
            <div className="detail-payment-methods" aria-label="Payment methods"><span>Cash on delivery</span><span>Direct bank transfer</span><span>EasyPaisa or JazzCash</span><span>PayFast Web Checkout</span></div>
            <button type="button" className="detail-write-review" onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" })}>WRITE A REVIEW</button>
            <a className="detail-full-details-link" href="#description"><span>Full product details</span><IconArrowRight size={17}/></a>
            <details className="detail-shipping-returns"><summary><span>Shipping &amp; Returns</span><IconChevronDown size={17}/></summary><p>Delivered in 2–4 working days. Not satisfied? Return within 7 days for a full refund.</p></details>
            <div className="detail-sku"><span>SKU</span><b>{product.id.toUpperCase()}</b></div><div className="detail-categories"><span>Category</span><Link to={`/?category=${encodeURIComponent(shopCategory(product.category))}`}>{product.category}</Link></div>
          </section>
        </section>
            <section className="detail-purchase-promise" aria-label="Shopping promises">
              <div><span>🛍️</span><b>{salesQuery.isLoading ? "…" : (salesQuery.data?.soldCount ?? 0).toLocaleString("en-PK")} Sold</b></div>
              <div><span>💵</span><b>Cash on Delivery</b></div>
              <div><span>🚚</span><b>Free Delivery above ₨2,500</b></div>
              <div><span>↩️</span><b>Money-Back Guarantee</b></div>
            </section>
        <nav className="detail-tabs"><a href="#description">DESCRIPTION</a><a href="#product-info">PRODUCT INFORMATION</a><a href="#reviews">REVIEWS</a></nav>
        <section id="description" className="detail-description"><div className="detail-section-label">PUNJAB PANSAR · PRODUCT DETAILS</div><h2>About this product</h2><p>{content?.description || `Explore ${product.name}, selected for the Punjab Pansar natural products collection. See the product packaging for usage and storage information.`}</p>{content?.highlights.length ? <div className="detail-admin-highlights"><h3>Product Highlights</h3><ul>{content.highlights.map((item, index) => <li key={index}>{item}</li>)}</ul></div> : null}<div className="detail-feature-list"><div><IconCheck/><span><b>Thoughtfully selected</b><small>Chosen for our natural products range</small></span></div><div><IconCheck/><span><b>Clearly packed</b><small>Product details are shown on the packaging</small></span></div><div><IconCheck/><span><b>Nationwide delivery</b><small>Available for delivery across Pakistan</small></span></div></div></section>
        <section className="detail-quality"><div><span className="detail-section-label">WHAT MATTERS TO US</span><h2>Good ingredients.<br/><em>Clear information.</em></h2><p>We keep product details straightforward, with the pack size and price clearly shown before you order.</p></div><div className="quality-table"><div className="quality-table-head"><b>YOUR SHOPPING CHECKLIST</b><b>PUNJAB PANSAR</b></div><div><span>Product details shown</span><IconCheck/></div><div><span>Price displayed before checkout</span><IconCheck/></div><div><span>Cash on delivery available</span><IconCheck/></div><div><span>Delivery across Pakistan</span><IconCheck/></div></div></section>
        <section className="detail-benefit-band" aria-label="Shopping benefits">
          <div><span>✦</span><b>100% carefully selected</b><small>Quality-focused product selection</small></div>
          <div><span>⌂</span><b>Cash on delivery</b><small>Pay when your parcel arrives</small></div>
          <div><span>↗</span><b>Nationwide delivery</b><small>Delivery across Pakistan</small></div>
          <div><span>✓</span><b>Customer support</b><small>Help before and after ordering</small></div>
        </section>
        <section id="product-info" className="detail-info"><div><span className="detail-section-label">AT A GLANCE</span><h2>Product information</h2></div><dl><div><dt>Product</dt><dd>{product.name}</dd></div><div><dt>Category</dt><dd>{product.category}</dd></div><div><dt>Pack size</dt><dd>{product.name.match(/\d+\s?(?:gm|g|ml)/i)?.[0] ?? "See packaging"}</dd></div>{content?.ingredients && <div><dt>Ingredients / composition</dt><dd>{content.ingredients}</dd></div>}{content?.storage && <div><dt>Storage</dt><dd>{content.storage}</dd></div>}</dl>{content?.benefits.length ? <div className="detail-info-extra"><h3>Benefits</h3><ul>{content.benefits.map((item, index) => <li key={index}>{item}</li>)}</ul></div> : null}{content?.howToUse && <div className="detail-info-extra"><h3>How to use</h3><p>{content.howToUse}</p></div>}{content?.precautions && <div className="detail-info-extra"><h3>Precautions</h3><p>{content.precautions}</p></div>}</section>
        <section id="reviews" className="detail-reviews"><span className="detail-section-label">SHOPPER FEEDBACK</span><h2>Customer reviews</h2><div className="reviews-empty"><div className="review-score">{reviewsQuery.data?.length ? (reviewsQuery.data.reduce((sum, item) => sum + item.rating, 0) / reviewsQuery.data.length).toFixed(1) : "—"}<small>{reviewsQuery.data?.length ? `${reviewsQuery.data.length} APPROVED REVIEWS` : "NO REVIEWS YET"}</small></div><div><b>{reviewsQuery.data?.length ? "What customers say" : "Be the first to review this product"}</b><p>Customer feedback is published after moderation.</p></div></div>{reviewsQuery.data?.map((item) => <article className="detail-approved-review" key={item.id}><b>{item.customerName}</b><span>{"★".repeat(item.rating)}{"☆".repeat(5-item.rating)}</span><p>{item.review}</p><small>{new Date(item.createdAt).toLocaleDateString("en-PK")}</small></article>)}<form className="detail-customer-form" onSubmit={sendReview}><h3>Write a review</h3><p className="detail-review-intro">Tried it? Tell other customers what you think. Your email will not be published.</p><div className="detail-form-grid"><label>Your name<input required maxLength={80} value={reviewDraft.name} onChange={(event) => setReviewDraft({ ...reviewDraft, name: event.target.value })} placeholder="Your name"/></label><label>Email address<input required type="email" maxLength={254} autoComplete="email" value={reviewDraft.email} onChange={(event) => setReviewDraft({ ...reviewDraft, email: event.target.value })} placeholder="you@example.com"/></label></div><label>Website (optional)<input type="url" maxLength={300} autoComplete="url" value={reviewDraft.website} onChange={(event) => setReviewDraft({ ...reviewDraft, website: event.target.value })} placeholder="https://yourwebsite.com"/></label><label>Rating<select value={reviewDraft.rating} onChange={(event) => setReviewDraft({ ...reviewDraft, rating: event.target.value })}><option value="5">★★★★★ — Excellent</option><option value="4">★★★★ — Good</option><option value="3">★★★ — Average</option><option value="2">★★ — Poor</option><option value="1">★ — Very poor</option></select></label><label>Your review<textarea required maxLength={1200} rows={4} value={reviewDraft.review} onChange={(event) => setReviewDraft({ ...reviewDraft, review: event.target.value })} placeholder="Share your experience with this product"/></label><label className="detail-review-remember"><input type="checkbox" checked={rememberReviewDetails} onChange={(event) => setRememberReviewDetails(event.target.checked)}/> <span>Save my name, email, and website in this browser for the next time I comment.</span></label><p className="detail-review-login-note"><strong>You have to be logged in to be able to add photos to your review.</strong></p><button type="submit" disabled={createReview.isPending}>{createReview.isPending ? "SUBMITTING…" : "SUBMIT REVIEW"}</button></form></section>
        <section id="cod-order" className="detail-cod-order">
          <form className="detail-customer-form detail-cod-form pp-delivery-form" onSubmit={sendCodOrder}>
            <div className="pp-checkout-steps"><span className="active"><b>1.</b> Details</span><i/><span><b>2.</b> Confirm</span><i/><span><b>3.</b> Delivered 🚚</span></div>
            <label>Full Name *<input required maxLength={100} autoComplete="name" value={orderDetails.name} onChange={(event) => setOrderDetails({ ...orderDetails, name: event.target.value })} placeholder="e.g. Ahmed Ali"/></label>
            <label>Phone Number (WhatsApp) *<input required type="tel" maxLength={24} autoComplete="tel" value={orderDetails.phone} onChange={(event) => setOrderDetails({ ...orderDetails, phone: event.target.value })} placeholder="+923XX-XXXXXXX"/></label>
            <div className="pp-checkout-city-qty">
              <label>City *<input required maxLength={80} autoComplete="address-level2" value={orderDetails.city} onChange={(event) => setOrderDetails({ ...orderDetails, city: event.target.value })} placeholder="Your city"/></label>
              <label>Quantity<input type="number" min={1} max={99} value={quantity} onChange={(event) => { const next=Math.max(1,Math.min(99,Number(event.target.value)||1)); setQuantity(next); if(bundleEnabled) setSelectedBundle(next<=3?next:0); }} /></label>
            </div>
            <label>Complete Address *<textarea required maxLength={500} minLength={10} rows={3} autoComplete="street-address" value={orderDetails.address} onChange={(event) => setOrderDetails({ ...orderDetails, address: event.target.value })} placeholder="House #, Street, Area, Landmark"/></label>
            <label>Email (optional, for order updates)<input type="email" maxLength={254} autoComplete="email" value={orderDetails.email} onChange={(event) => setOrderDetails({ ...orderDetails, email: event.target.value })}/></label>
            <label className="pp-gift-box"><input type="checkbox" checked={giftBox} onChange={(event)=>setGiftBox(event.target.checked)}/><span><b>🎁 Add Gift Box Packing</b><small>Premium box + ribbon + greeting card – perfect for gifting</small></span><strong>+ Rs199</strong></label>
            <div className="pp-discount-entry"><input aria-label="Discount code" placeholder="DISCOUNT CODE" value={discountCode} onChange={(event)=>{setDiscountCode(event.target.value);setDiscountNotice("");}}/><button type="button" onClick={()=>setDiscountNotice(discountCode.trim() ? "This discount code could not be verified. Please check the code or contact WhatsApp support." : "Please enter a discount code.")}>Apply</button></div>
            {discountNotice && <p className="pp-discount-notice" role="status">{discountNotice}</p>}
            <div className="pp-order-total">
              <div><span>{product.name} × {quantity}</span><span>{money(selectedTotal)}</span></div>
              {giftBox && <div><span>Gift box packing</span><span>Rs199</span></div>}
              <div><span>Delivery</span><strong>{selectedTotal >= 2500 ? "FREE" : "Rs200"}</strong></div>
              <div className="pp-order-grand-total"><b>Total (Cash on Delivery)</b><b>{money(selectedTotal + (giftBox?199:0) + (selectedTotal>=2500?0:200))}</b></div>
              {selectedTotal >= 2500 && <p>🎉 You're saving Rs200 on this order</p>}
            </div>
            <button className="pp-confirm-order" type="submit" disabled={createCodOrder.isPending}>{createCodOrder.isPending ? "PLACING ORDER…" : "✅ CONFIRM ORDER – CASH ON DELIVERY"}</button>
            <small className="pp-secure-note">🔒 Your information is safe &amp; secure</small>
            {orderNotice && <p className="detail-form-notice" role="status">{orderNotice}</p>}
          </form>
          <aside className="pp-delivery-benefits">
            <div className="pp-delivery-product-image"><img src={image} alt={product.name}/></div>
            <article><span>💵</span><div><b>No Advance Payment</b><p>Pay cash only when the parcel reaches your door.</p></div></article>
            <article><span>📦</span><div><b>Check Before You Pay</b><p>📦 Open &amp; check your parcel before you pay</p></div></article>
            <article><span>🚚</span><div><b>Fast Delivery</b><p>Nationwide delivery through trusted couriers.</p></div></article>
            <article><span>📞</span><div><b>WhatsApp Support</b><p>Questions? Message us anytime.</p></div></article>
          </aside>
        </section>
        <section className="detail-faq"><div className="detail-section-label">NEED TO KNOW</div><h2>Frequently asked questions</h2>{faq.map((item, index) => <details key={index}><summary>{item.question}<IconChevronDown size={17}/></summary><p>{item.answer}</p></details>)}</section>
        <section className="detail-related"><div className="detail-section-label">MORE FROM THE COLLECTION</div><div className="detail-related-heading"><h2>You may also like</h2><Link to="/">VIEW ALL PRODUCTS <IconArrowRight size={16}/></Link></div><div className="detail-related-grid">{related.map((item) => <Link className="related-card" key={item.id} to={`/products/${item.id}`}><div><img src={item.image.startsWith("/") ? categoryImage[item.category] : item.image} alt={item.name}/>{item.badge && <span>{item.badge}</span>}</div><small>{item.category}</small><b>{item.name}</b><strong>{money(item.price)}</strong></Link>)}</div></section>
      </>}
    </main>
    <footer className="detail-footer"><div><Link to="/" className="detail-footer-brand"><IconLeaf/> PUNJAB PANSAR</Link><p>Natural goodness, carefully selected for your everyday.</p></div><div><b>SHOP</b><Link to="/">All products</Link><Link to="/?category=Herbs">Herbs</Link><Link to="/?category=Honey">Honey</Link><Link to="/?category=Oils">Oils</Link></div><div><b>WE'RE HERE TO HELP</b><p>Questions about your order?</p><a href="https://wa.me/923008720060" target="_blank" rel="noreferrer">Chat on WhatsApp ↗</a></div></footer>
    {notice && <div className="detail-notice" role="status">{notice}<Link to="/" state={{ openCart: true }}>VIEW CART</Link><button onClick={() => setNotice("")} aria-label="Dismiss">×</button></div>}
  </div>;
}
