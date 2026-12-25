import { useActionMutation, useActionQuery, useSession } from "@agent-native/core/client/hooks";
import { IconArrowLeft, IconEdit, IconPackage, IconPlus, IconSearch, IconTrash, IconUpload, IconX } from "@tabler/icons-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { FormEvent } from "react";
import { Link } from "react-router";

const categories = ["Herbs", "Dried Berries", "Dates", "Supplements", "Seeds", "Herbal", "Honey", "Capsules", "Oils", "Dry Fruits", "Hair Care", "Herbs & Seeds", "Herbal Tea", "Berries", "Wellness", "Brows"];
const emptyDraft = { name: "", shortDescription: "", category: "Herbs & Seeds", price: "", originalPrice: "", image: "", badge: "", description: "", subtitle: "", highlightsHtml: "", benefits: "", howToUse: "", ingredients: "", storage: "", precautions: "", faq: "", bundleEnabled: false, buyOnePrice: "", buyTwoPrice: "", buyThreePrice: "" };
type AdminProduct = { id: string; name: string; category: string; price: number; originalPrice: number | null; image: string; badge: string | null; description: string };
type ProductInput = Omit<AdminProduct, "id">;
const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
function readProductContent(raw: string) {
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object" && value.version === 1) return {
      description: String(value.description ?? ""), shortDescription: String(value.shortDescription ?? ""), subtitle: String(value.subtitle ?? ""),
      highlightsHtml: typeof value.highlightsHtml === "string" ? value.highlightsHtml : Array.isArray(value.highlights) ? value.highlights.map((item: string) => `<p>${String(item).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[char] as string))}</p>`).join("") : "",
      benefits: Array.isArray(value.benefits) ? value.benefits.join("\n") : "",
      howToUse: String(value.howToUse ?? ""), ingredients: String(value.ingredients ?? ""),
      storage: String(value.storage ?? ""), precautions: String(value.precautions ?? ""),
      faq: Array.isArray(value.faq) ? value.faq.map((item: any) => `${item.question} | ${item.answer}`).join("\n") : "",
      bundleEnabled: Boolean(value.bundleOffers?.enabled),
      buyOnePrice: value.bundleOffers?.prices?.[1] == null ? "" : String(value.bundleOffers.prices[1]),
      buyTwoPrice: value.bundleOffers?.prices?.[2] == null ? "" : String(value.bundleOffers.prices[2]),
      buyThreePrice: value.bundleOffers?.prices?.[3] == null ? "" : String(value.bundleOffers.prices[3]),
    };
  } catch {}
  return { description: raw, shortDescription: "", subtitle: "", highlightsHtml: "", benefits: "", howToUse: "", ingredients: "", storage: "", precautions: "", faq: "", bundleEnabled: false, buyOnePrice: "", buyTwoPrice: "", buyThreePrice: "" };
}
function writeProductContent(draft: typeof emptyDraft) {
  const lines = (value: string) => value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  return JSON.stringify({
    version: 1, description: draft.description.trim(), shortDescription: draft.shortDescription.trim(), subtitle: draft.subtitle.trim(),
    highlightsHtml: draft.highlightsHtml, benefits: lines(draft.benefits),
    howToUse: draft.howToUse.trim(), ingredients: draft.ingredients.trim(),
    storage: draft.storage.trim(), precautions: draft.precautions.trim(),
    faq: lines(draft.faq).map((line) => { const [question, ...answer] = line.split("|"); return { question: question.trim(), answer: answer.join("|").trim() }; }).filter((item) => item.question && item.answer),
    bundleOffers: { enabled: draft.bundleEnabled, prices: { 1: draft.buyOnePrice ? Number(draft.buyOnePrice) : null, 2: draft.buyTwoPrice ? Number(draft.buyTwoPrice) : null, 3: draft.buyThreePrice ? Number(draft.buyThreePrice) : null } },
  });
}
const imageFor = (category: string) => category === "Honey"
  ? "https://images.pexels.com/photos/9228574/pexels-photo-9228574.jpeg"
  : category === "Berries" || category === "Dry Fruits" || category === "Dates"
    ? "https://images.pexels.com/photos/38802747/pexels-photo-38802747.jpeg"
    : category === "Oils" || category === "Wellness"
      ? "https://images.pexels.com/photos/7020055/pexels-photo-7020055.jpeg"
      : "https://images.pexels.com/photos/15760105/pexels-photo-15760105.jpeg";

function RichTextEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Range | null>(null);
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) editorRef.current.innerHTML = value;
  }, [value]);
  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      selectionRef.current = selection.getRangeAt(0).cloneRange();
    }
  };
  const run = (command: string, argument?: string) => {
    editorRef.current?.focus();
    if (selectionRef.current) {
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(selectionRef.current);
    }
    document.execCommand(command, false, argument);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      saveSelection();
    }
  };
  const applyFontSize = (size: string) => {
    if (!size) return;
    run("fontSize", "7");
    editorRef.current?.querySelectorAll('font[size="7"]').forEach((font) => {
      const span = document.createElement("span");
      span.style.fontSize = size;
      span.innerHTML = font.innerHTML;
      font.replaceWith(span);
    });
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
      saveSelection();
    }
  };
  const tools = [
    ["Bold", "bold", "B"], ["Italic", "italic", "I"], ["Underline", "underline", "U"],
    ["Strikethrough", "strikeThrough", "S"], ["Heading 1", "formatBlock", "H1"], ["Heading 2", "formatBlock", "H2"],
    ["Heading 3", "formatBlock", "H3"], ["Paragraph", "formatBlock", "P"],
    ["Bulleted list", "insertUnorderedList", "• List"], ["Numbered list", "insertOrderedList", "1. List"],
    ["Align left", "justifyLeft", "Left"], ["Align center", "justifyCenter", "Center"],
    ["Align right", "justifyRight", "Right"], ["Indent", "indent", "→ Indent"], ["Outdent", "outdent", "← Outdent"], ["Undo", "undo", "↶"], ["Redo", "redo", "↷"],
    ["Clear formatting", "removeFormat", "Clear"],
  ] as const;
  return <div className="admin-rich-editor">
    <div className="admin-rich-toolbar" role="toolbar" aria-label="Product content formatting">
      {tools.map(([label, command, caption]) => <button key={label} type="button" title={label} aria-label={label} onMouseDown={(event) => event.preventDefault()} onClick={() => run(command, command === "formatBlock" ? caption.toLowerCase() : undefined)}>{caption}</button>)}
      <label className="admin-font-size-control" title="Change selected text size">Font size
        <select aria-label="Font size" defaultValue="" onMouseDown={saveSelection} onChange={(event) => { applyFontSize(event.currentTarget.value); event.currentTarget.value = ""; }}>
          <option value="" disabled>Size</option>
          <option value="12px">12 px</option><option value="14px">14 px</option><option value="16px">16 px</option><option value="18px">18 px</option><option value="20px">20 px</option><option value="24px">24 px</option><option value="28px">28 px</option><option value="32px">32 px</option><option value="36px">36 px</option><option value="48px">48 px</option>
        </select>
      </label>
      <button type="button" title="Text color" onMouseDown={(event) => event.preventDefault()} onClick={() => { const color = window.prompt("Enter text color (e.g. #245238)"); if (color && /^#[0-9a-f]{6}$/i.test(color)) run("foreColor", color); }}>Text color</button>
      <button type="button" title="Highlight color" onMouseDown={(event) => event.preventDefault()} onClick={() => { const color = window.prompt("Enter highlight color (e.g. #fff2a8)"); if (color && /^#[0-9a-f]{6}$/i.test(color)) run("hiliteColor", color); }}>Highlight</button>
      <button type="button" title="Insert link" onMouseDown={(event) => event.preventDefault()} onClick={() => { const url = window.prompt("Enter link URL (https://…)"); if (url && /^https?:\/\//i.test(url)) run("createLink", url); }}>Link</button>
    </div>
    <div ref={editorRef} className="admin-rich-content" contentEditable suppressContentEditableWarning role="textbox" aria-label="Product content editor" aria-multiline="true" data-placeholder="Write any product information here. Select text to format it…" onMouseUp={saveSelection} onKeyUp={saveSelection} onInput={(event) => { onChange(event.currentTarget.innerHTML); saveSelection(); }} />
    <small className="admin-rich-help">Format your content freely. Changes are saved with the product and displayed on its product page.</small>
  </div>;
}

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export function meta() {
  return [{ title: "Product Admin | Punjab Pansar" }, { name: "robots", content: "noindex, nofollow" }];
}

export default function AdminRoute() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { status, session } = useSession();
  const isAuthenticated = status === "authenticated";
  const productsQuery = useActionQuery<AdminProduct[]>("list-admin-products", {}, { enabled: isAuthenticated });
  const [draft, setDraft] = useState(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageUpload, setImageUpload] = useState<{ data: string; filename: string } | null>(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const uploadImage = useActionMutation<{ url: string }, { data: string; filename: string }>("upload-product-image");
  const createProduct = useActionMutation<AdminProduct, ProductInput>("create-product");
  const updateProduct = useActionMutation<AdminProduct, ProductInput & { id: string }>("update-product");
  const deleteProduct = useActionMutation<{ id: string }, { id: string }>("delete-product");
  const products = productsQuery.data ?? [];
  const visibleProducts = useMemo(() => products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase())), [products, search]);
  const busy = uploadImage.isPending || createProduct.isPending || updateProduct.isPending;
  const editId = searchParams.get("edit");
  useEffect(() => { if (!editId || !productsQuery.data) return; const product = productsQuery.data.find((item) => item.id === editId); if (!product) return; setEditingId(product.id); setImageUpload(null); setDraft({ name: product.name, category: product.category, price: String(product.price), originalPrice: product.originalPrice == null ? "" : String(product.originalPrice), image: product.image, badge: product.badge ?? "", ...readProductContent(product.description) }); }, [editId, productsQuery.data]);

  const resetDraft = () => {
    setDraft(emptyDraft);
    setEditingId(null);
    setImageUpload(null);
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");
    try {
      const image = imageUpload
        ? (await uploadImage.mutateAsync(imageUpload)).url
        : draft.image.trim();
      if (!image) throw new Error("Choose a product image or enter its image URL.");
      const product = {
        name: draft.name.trim(),
        category: draft.category,
        price: Number(draft.price),
        originalPrice: draft.originalPrice ? Number(draft.originalPrice) : null,
        image,
        badge: draft.badge.trim() || null,
        description: writeProductContent(draft),
      };
      if (editingId) {
        await updateProduct.mutateAsync({ id: editingId, ...product });
        setNotice("Product updated and visible in the storefront.");
      } else {
        await createProduct.mutateAsync(product);
        setNotice("Product added and visible in the storefront.");
      }
      resetDraft();
      await productsQuery.refetch();
      navigate("/admin");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save the product.");
    }
  };

  const editProduct = (product: AdminProduct) => {
    setEditingId(product.id);
    setImageUpload(null);
    setDraft({
      name: product.name,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice === null ? "" : String(product.originalPrice),
      image: product.image,
      badge: product.badge ?? "",
      ...readProductContent(product.description),
    });
    setNotice("");
    document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const removeProduct = async (id: string, name: string) => {
    if (!window.confirm(`Remove “${name}” from the storefront?`)) return;
    setNotice("");
    try {
      await deleteProduct.mutateAsync({ id });
      await productsQuery.refetch();
      if (editingId === id) resetDraft();
      setNotice("Product removed from the storefront.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not remove the product.");
    }
  };

  return <main className="admin-page">
    <header className="admin-header"><Link to="/" className="admin-brand"><span className="admin-brand-mark"><IconPackage size={22}/></span><span><b>PUNJAB PANSAR</b><small>STORE ADMIN</small></span></Link><nav className="admin-nav"><Link to="/admin/dashboard">Overview</Link><Link to="/admin" aria-current="page">Products</Link><Link to="/admin/categories">Categories</Link><Link to="/admin/orders">Orders</Link><Link to="/admin/reviews">Reviews</Link><Link to="/admin/customers">Customers</Link></nav><Link to="/" className="admin-back"><IconArrowLeft size={16}/> Storefront</Link></header>
    <div className="admin-main">
      <div className="admin-intro"><div><span className="admin-kicker">CATALOG MANAGEMENT</span><h1>Add Product</h1><p>Create a product listing and publish it to your Punjab Pansar storefront.</p>{session?.email && <p className="admin-account">Signed in as {session.email}</p>}</div><Link className="admin-add-product-button" to="/admin">← Manage Products</Link></div>
      {notice && <div className="admin-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notice"><IconX size={16}/></button></div>}
      <style>{`.admin-layout.admin-add-only{grid-template-columns:minmax(0,1fr)}.admin-layout.admin-add-only>.admin-list-card{display:none}.admin-bundle-settings{margin:22px 0;padding:20px;border:1px solid #d9e5dc;border-radius:14px;background:#f7faf7}.admin-bundle-toggle{display:flex;gap:10px;align-items:center;font-weight:700;margin:16px 0}.admin-bundle-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media(max-width:700px){.admin-bundle-fields{grid-template-columns:1fr}}.admin-rich-editor{margin:10px 0 22px;border:1px solid #cfd9d1;border-radius:12px;overflow:hidden;background:#fff}.admin-rich-toolbar{display:flex;flex-wrap:wrap;gap:6px;padding:10px;border-bottom:1px solid #e1e8e2;background:#f6f8f6}.admin-rich-toolbar button{min-width:36px;padding:7px 9px;border:1px solid #d5ded6;border-radius:7px;background:#fff;color:#244a32;font-weight:700;cursor:pointer}.admin-rich-toolbar button:hover{background:#e8f0e9}.admin-font-size-control{display:inline-flex;align-items:center;gap:5px;padding:0 5px;color:#244a32;font-size:12px;font-weight:700}.admin-font-size-control select{max-width:92px;padding:7px 5px;border:1px solid #d5ded6;border-radius:7px;background:#fff;color:#244a32}.admin-rich-content{min-height:220px;padding:16px;outline:none;line-height:1.65;color:#26352b}.admin-rich-content:empty:before{content:attr(data-placeholder);color:#8b978e;pointer-events:none}.admin-rich-content h1{font-size:1.8rem;font-weight:750;margin:16px 0 10px}.admin-rich-content h2{font-size:1.45rem;font-weight:700;margin:14px 0 8px}.admin-rich-content h3{font-size:1.2rem;font-weight:700;margin:12px 0 6px}.admin-rich-content ul,.admin-rich-content ol{padding-left:26px;list-style:revert}.admin-rich-help{display:block;padding:0 16px 12px;color:#68766c}.admin-add-product-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 18px;border-radius:10px;background:#234f35;color:#fff;text-decoration:none;font-weight:700}`}</style><div className="admin-layout admin-add-only">
        <section className="admin-form-card" id="product-form"><div className="admin-card-heading"><div><span className="admin-kicker">{editingId ? "EDIT LISTING" : "NEW LISTING"}</span><h2>{editingId ? "Update product" : "Add a product"}</h2></div>{editingId && <button className="admin-cancel" onClick={resetDraft}>Cancel</button>}</div>
          <form onSubmit={saveProduct}>
            <label className="admin-field">Product name<input required minLength={2} maxLength={120} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="e.g. Sidr Honey 500g"/></label>\n            <label className="admin-field">Product description <small>(short description shown as product information)</small><textarea maxLength={1000} rows={3} value={draft.shortDescription} onChange={(event) => setDraft({ ...draft, shortDescription: event.target.value })} placeholder="Write a short description of this product…"/></label>
            <div className="admin-form-row"><label className="admin-field">Category<select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="admin-field">Badge (optional)<input maxLength={40} value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} placeholder="Popular, Sale…"/></label></div>
            <div className="admin-form-row"><label className="admin-field">Price (PKR)<input required type="number" min="1" step="1" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} placeholder="650"/></label><label className="admin-field">Original price (optional)<input type="number" min="1" step="1" value={draft.originalPrice} onChange={(event) => setDraft({ ...draft, originalPrice: event.target.value })} placeholder="850"/></label></div>
            <label className="admin-field">Product image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async (event) => { const file = event.currentTarget.files?.[0]; if (!file) return; if (file.size > 5_000_000 || !["image/png", "image/jpeg", "image/webp"].includes(file.type)) { setImageUpload(null); setNotice("Choose a PNG, JPEG, or WebP image up to 5 MB."); return; } try { setImageUpload({ data: await readImage(file), filename: file.name }); setNotice(""); } catch (error) { setNotice(error instanceof Error ? error.message : "Could not read the selected image."); } }}/></label>
            <label className="admin-field">Or paste an image URL<input type="url" maxLength={2048} value={draft.image} onChange={(event) => { setDraft({ ...draft, image: event.target.value }); setImageUpload(null); }} placeholder="https://…"/></label>
            {(imageUpload?.data || draft.image) && <img className="admin-image-preview" src={imageUpload?.data ?? (draft.image.startsWith("/") ? imageFor(draft.category) : draft.image)} alt="Product preview"/>}
            <section className="admin-bundle-settings"><div className="admin-detail-settings-heading"><span className="admin-kicker">VOLUME DISCOUNTS</span><h3>Buy More, Save More</h3><p>Enable this section to show bundle offers on this product page. Enter the final total price for each bundle; crossed-out totals and savings are calculated automatically from the regular product price.</p></div><label className="admin-bundle-toggle"><input type="checkbox" checked={draft.bundleEnabled} onChange={(event) => setDraft({ ...draft, bundleEnabled: event.target.checked })}/> Show Buy More, Save More on product page</label>{draft.bundleEnabled && <div className="admin-bundle-fields"><label className="admin-field">Buy 1 — final total price (PKR)<input type="number" min="1" step="1" value={draft.buyOnePrice} onChange={(event) => setDraft({ ...draft, buyOnePrice: event.target.value })} placeholder={draft.price || "3000"}/><small>Regular price. Leave empty to use the product price.</small></label><label className="admin-field">Buy 2 — final total price (PKR)<input type="number" min="1" step="1" value={draft.buyTwoPrice} onChange={(event) => setDraft({ ...draft, buyTwoPrice: event.target.value })} placeholder="e.g. 5400"/><small>Original total is regular price × 2.</small></label><label className="admin-field">Buy 3 — final total price (PKR)<input type="number" min="1" step="1" value={draft.buyThreePrice} onChange={(event) => setDraft({ ...draft, buyThreePrice: event.target.value })} placeholder="e.g. 7200"/><small>Original total is regular price × 3.</small></label></div>}</section>
            <div className="admin-detail-settings"><div className="admin-detail-settings-heading"><span className="admin-kicker">PRODUCT PAGE CONTENT</span><h3>Detailed product page settings</h3><p>Fill in the information for this product. Leave a field empty if it does not apply.</p></div>
            <div className="admin-field"><span>Product overview</span><RichTextEditor value={draft.description} onChange={(description) => setDraft((current) => ({ ...current, description }))} /></div>\n            <RichTextEditor value={draft.highlightsHtml} onChange={(highlightsHtml) => setDraft((current) => ({ ...current, highlightsHtml }))} />
            <label className="admin-field">Frequently asked questions <small>(one per line, format: Question | Answer)</small><textarea maxLength={4000} rows={5} value={draft.faq} onChange={(event) => setDraft({ ...draft, faq: event.target.value })} placeholder={"How do I use this product? | Follow the instructions on the pack.\nHow is it delivered? | Nationwide delivery is available."}/></label>
          </div>
            <button className="admin-save" type="submit" disabled={busy}>{busy ? <><IconUpload size={17}/> Saving…</> : <><IconPlus size={17}/>{editingId ? "Save changes" : "Add product"}</>}</button>
          </form>
        </section>
        <section className="admin-list-card"><div className="admin-list-heading"><div><span className="admin-kicker">NEW STOREFRONT LISTING</span><h2>Product information</h2></div><label className="admin-search"><IconSearch size={16}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" aria-label="Search products"/></label></div>
          {status !== "authenticated" ? <div className="admin-empty">Sign in with the authorized store-admin account to manage products.</div> : productsQuery.isLoading ? <div className="admin-empty">Loading product catalog…</div> : productsQuery.isError ? <div className="admin-empty">You do not have access to this product catalog, or it could not be loaded.</div> : visibleProducts.length === 0 ? <div className="admin-empty">No matching products. Add your first product using the form.</div> : <div className="admin-product-list">{visibleProducts.map((product) => <article className="admin-product-row" key={product.id}><img src={product.image.startsWith("/") ? imageFor(product.category) : product.image} alt=""/><div className="admin-product-copy"><b>{product.name}</b><small>{product.category}{product.badge ? ` · ${product.badge}` : ""}</small><strong>{money(product.price)}{product.originalPrice && <del>{money(product.originalPrice)}</del>}</strong></div><div className="admin-row-actions"><button onClick={() => editProduct(product)} aria-label={`Edit ${product.name}`}><IconEdit size={16}/></button><button onClick={() => removeProduct(product.id, product.name)} aria-label={`Delete ${product.name}`} disabled={deleteProduct.isPending}><IconTrash size={16}/></button></div></article>)}</div>}
        </section>
      </div>
    </div>
  </main>;
}
