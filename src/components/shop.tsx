"use client";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, CheckCircle2, ChefHat, ChevronDown, ChevronLeft, ChevronRight, Clock3, Heart, Leaf, Mail, Menu, MessageCircle, Minus, Package, Plus, Search, ShieldCheck, ShoppingBag, SlidersHorizontal, Star, Truck, UserRound, Wheat, X } from "lucide-react";
import { sampleProducts, money, orderTotals, matchesCollection, productCategories, type ShopProduct } from "@/lib/products";
type User = { id: string; name: string; email: string; role: string };
type Order = { id: string; name: string; address: string; city: string; state: string; pincode: string; phone: string; total: number; shipping: number; status: string; createdAt: string; items: { productName: string; unitPrice: number; quantity: number; productImage: string }[]; user?: { email: string } };
async function api(path: string, method = "GET", body?: unknown) { const response = await fetch(`/api/${path}`, { method, headers: { "Content-Type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) }); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again."); return data; }
function Brand() { return <a href="/" className="brand" aria-label="Kitchen Crisp home"><img src="/images/logo.png" alt="Kitchen Crisp Logo" className="brand-logo" /><span>Kitchen <i>Crisp</i><small>THE EVERYDAY PANTRY</small></span></a>; }
function Modal({ title, children, close, wide = false }: { title: string; children: ReactNode; close: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); const previous = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = previous; }; }, []);
  return <dialog ref={ref} className={`modal ${wide ? "wide" : ""}`} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}><div className="modal-heading"><h2>{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={close}><X /></button></div>{children}</dialog>;
}
function ProductCarousel({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const valid = images.filter(Boolean);
  if (!valid.length) return null;
  if (valid.length === 1) {
    return <img src={valid[0]} alt={name} className="carousel-image single" />;
  }
  return (
    <div className="carousel-container" aria-label={`${name} image gallery`}>
      <div className="carousel-main">
        <img src={valid[index]} alt={`${name} - view ${index + 1}`} className="carousel-image" />
        <button
          type="button"
          className="carousel-btn prev"
          onClick={e => { e.stopPropagation(); setIndex((index - 1 + valid.length) % valid.length); }}
          aria-label="Previous image"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="carousel-btn next"
          onClick={e => { e.stopPropagation(); setIndex((index + 1) % valid.length); }}
          aria-label="Next image"
        >
          <ChevronRight size={20} />
        </button>
        <span className="carousel-count">{index + 1} / {valid.length}</span>
      </div>
      <div className="carousel-thumbs">
        {valid.map((img, i) => (
          <button
            key={i}
            type="button"
            className={`carousel-thumb ${i === index ? "active" : ""}`}
            onClick={e => { e.stopPropagation(); setIndex(i); }}
            aria-label={`View photo ${i + 1}`}
          >
            <img src={img} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}
export default function Shop({ adminView = false }: { adminView?: boolean }) {
  const [products, setProducts] = useState<ShopProduct[]>(sampleProducts);
  const [user, setUser] = useState<User | null>(null);
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [category, setCategory] = useState("All products");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState("featured");
  const [modal, setModal] = useState<string | null>(null);
  const [detail, setDetail] = useState<ShopProduct | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [success, setSuccess] = useState<Order | null>(null);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [faq, setFaq] = useState<number | null>(null);
  const [authMode, setAuthMode] = useState("login");
  const [authStep, setAuthStep] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [error, setError] = useState("");
  const checkoutKey = useRef<string | null>(null);
  const cartItems = products.filter(p => cart[p.id]).map(p => ({ ...p, quantity: cart[p.id], unitPrice: p.price }));
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const totals = orderTotals(cartItems);
  function message(text: string) { setToast(text); }
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 6000); return () => clearTimeout(timer); }, [toast]);
  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem("kk-cart") || "{}"); setCart(Object.fromEntries(Object.entries(saved).filter(([id, q]) => sampleProducts.some(p => p.id === id) && Number.isInteger(q) && Number(q) > 0 && Number(q) <= 20)) as Record<string, number>); } catch { /* Ignore invalid browser data. */ }
    Promise.all([api("products"), api("auth/me")]).then(async ([catalogue, session]) => {
      setProducts(catalogue.products); setPreview(catalogue.preview); setUser(session.user);
      if (session.user) { const data = await api("cart"); setProducts([...catalogue.products, ...data.items.map((x: { product: ShopProduct }) => x.product).filter((p: ShopProduct) => !catalogue.products.some((c: ShopProduct) => c.id === p.id))]); setCart(Object.fromEntries(data.items.map((x: { productId: string; quantity: number }) => [x.productId, x.quantity]))); }
    }).catch(e => message(e.message)).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("kk-cart", JSON.stringify(cart)); }, [cart, ready]);
  useEffect(() => {
    if (!ready || imagesLoaded) return;
    let cancelled = false;
    const cleanups: (() => void)[] = [];
    const finish = () => { if (!cancelled) setImagesLoaded(true); };
    const fallback = setTimeout(finish, 8000);
    const frame = requestAnimationFrame(() => {
      const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("header img, main img"));
      if (!imgs.length) { finish(); return; }
      let remaining = 0;
      const doneOne = () => {
        remaining -= 1;
        if (remaining <= 0) finish();
      };
      for (const img of imgs) {
        if (img.complete) continue;
        remaining += 1;
        img.addEventListener("load", doneOne, { once: true });
        img.addEventListener("error", doneOne, { once: true });
        cleanups.push(() => {
          img.removeEventListener("load", doneOne);
          img.removeEventListener("error", doneOne);
        });
      }
      if (remaining === 0) finish();
    });
    return () => {
      cancelled = true;
      clearTimeout(fallback);
      cancelAnimationFrame(frame);
      cleanups.forEach(fn => fn());
    };
  }, [ready, imagesLoaded]);
  useEffect(() => {
    if (!imagesLoaded) return;
    const timer = setTimeout(() => setShowLoader(false), 380);
    return () => clearTimeout(timer);
  }, [imagesLoaded]);
  function open(name: string) { setError(""); setModal(name); setMenu(false); }
  async function changeCart(id: string, quantity: number) {
    if (busy) return;
    if (quantity > 20) { message("You can add up to 20 of each product."); return; }
    setBusy(true);
    try {
      if (user) await api("cart", "POST", { productId: id, quantity });
      setCart(old => { const next = { ...old }; if (quantity) next[id] = quantity; else delete next[id]; return next; });
      checkoutKey.current = null;
      if (quantity > (cart[id] || 0)) message("Added to your bag.");
    } catch (e) { message((e as Error).message); } finally { setBusy(false); }
  }
  async function refreshCart() { const [catalogue, data] = await Promise.all([api("products"), api("cart")]); setProducts([...catalogue.products, ...data.items.map((x: { product: ShopProduct }) => x.product).filter((p: ShopProduct) => !catalogue.products.some((c: ShopProduct) => c.id === p.id))]); setCart(Object.fromEntries(data.items.map((x: { productId: string; quantity: number }) => [x.productId, x.quantity]))); }
  async function authenticate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); const values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (!authStep) {
        const res = await api("auth/request", "POST", { ...values, mode: authMode });
        if (res.directLogin && res.user) {
          setUser(res.user);
          const existing = await api("cart").catch(() => ({ items: [] }));
          const merged: Record<string, number> = Object.fromEntries((existing.items || []).map((x: { productId: string; quantity: number }) => [x.productId, x.quantity]));
          for (const [productId, quantity] of Object.entries(cart)) { const next = Math.max(quantity, merged[productId] || 0); await api("cart", "POST", { productId, quantity: next }).catch(() => {}); merged[productId] = next; }
          setCart(merged); setModal(null); message(`Welcome, ${res.user.name || "Admin"}!`);
          return;
        }
        setAuthEmail(values.email as string); setAuthStep(true);
        message("Verification code sent! Please check your spam folder just in case.");
      }
      else {
        const data = await api("auth/verify", "POST", { ...values, email: authEmail, mode: authMode }); setUser(data.user);
        const existing = await api("cart");
        const merged: Record<string, number> = Object.fromEntries(existing.items.map((x: { productId: string; quantity: number }) => [x.productId, x.quantity]));
        for (const [productId, quantity] of Object.entries(cart)) { const next = Math.max(quantity, merged[productId] || 0); await api("cart", "POST", { productId, quantity: next }); merged[productId] = next; }
        setCart(merged); setModal(null); setAuthStep(false); message(`Welcome, ${(data.user.name || "friend").split(" ")[0]}!`);
      }
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function checkout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    if (!checkoutKey.current) checkoutKey.current = crypto.randomUUID();
    try {
      const data = await api("orders", "POST", { ...Object.fromEntries(new FormData(e.currentTarget)), idempotencyKey: checkoutKey.current, expectedTotal: totals.total });
      setSuccess(data.order); setCart({}); checkoutKey.current = null; setModal("success");
      message("Order placed! We’ve sent a confirmation email—please check your spam folder just in case.");
    }
    catch (e) { setError((e as Error).message); await refreshCart().catch(() => {}); } finally { setBusy(false); }
  }
  async function showOrders() { try { const data = await api("orders"); setOrders(data.orders); open("orders"); } catch (e) { message((e as Error).message); } }
  const visible = products.filter(p => p.active !== false && matchesCollection(p, category) && `${p.name} ${p.description}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0);
  const faqs = [
    ["Do I need to prepare every product?", "Yes. All items are premixes designed for quick, effortless preparation using the simple pack instructions. Check each pack for storage instructions and best-before dates."],
    ["How does cash on delivery work?", "Place your order with your delivery address. Our team will contact you by email to confirm the order and delivery details. Pay the confirmed amount when your order arrives."],
    ["What are the delivery charges?", "Delivery charges are flexible based on your location and order. Our kitchen team will confirm delivery details directly with you before dispatch."],
    ["Can I ask about ingredients or allergens?", "Absolutely. Email our team before ordering if you have a food allergy or dietary requirement. Always check the ingredient and allergen information on the pack before use."],
  ];
  return <>
    {showLoader && (
      <div className={imagesLoaded ? "page-loader done" : "page-loader"} role="status" aria-live="polite" aria-label="Loading page">
        <div className="page-loader-box">
          <div className="page-loader-brand">
            <span>Kitchen <i>Crisp</i></span>
            <small>THE EVERYDAY PANTRY</small>
          </div>
          <div className="page-loader-spinner" aria-hidden="true" />
          <p>Preparing your pantry…</p>
        </div>
      </div>
    )}
    <div className="announcement"><span>HOMEMADE PREMIXES FOR YOUR KITCHEN</span><span><Truck size={15} /> Flexible delivery across all orders <ArrowRight size={14} /></span></div>
    <header className="header"><div className="container header-inner"><Brand /><nav className={menu ? "nav mobile-open" : "nav"}><a className={!adminView ? "active" : ""} href="/#shop">Shop</a><a href="/#story">Our story</a><a href="/#how">How it works</a><a href="/#faq">FAQs</a></nav><div className="header-actions"><button className="icon-button search-trigger" aria-label="Search products" onClick={() => { setSearchOpen(!searchOpen); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); }}><Search size={21} /></button><button className="icon-button" aria-label={user ? "Your account" : "Sign in"} onClick={() => open(user ? "account" : "auth")}><UserRound size={21} /></button><span className="header-divider" /><button className="bag-button" onClick={() => open("cart")} aria-label={`Shopping bag, ${count} items`}><ShoppingBag size={20} /><span>Bag</span><b>{count}</b></button><button className="icon-button mobile-menu" aria-label="Toggle navigation" onClick={() => setMenu(!menu)}><Menu /></button></div></div></header>
    {adminView ? <main className="container admin-main"><Admin user={user} ready={ready} signIn={() => open("auth")} notify={message} onUpdate={async () => { const data = await api("products"); setProducts(data.products); }} /></main> : <main>
      <section className="hero"><div className="container hero-inner"><div className="hero-copy"><div className="eyebrow">THE KITCHEN CRISP PANTRY</div><h1>Cook.<br /><span>Crisp.</span></h1><p>Wholesome premixes for your kitchen.<br />Fresh, homemade flavours made simple.</p><a href="#shop" className="primary-button">Shop the collection <ArrowRight size={20} /></a><div className="hero-footnote"><span>Mix it yourself.<br />Quick & simple.</span><span>Authentic premixes<br />for every kitchen.</span></div></div><div className="hero-art"><div className="hero-photo-label"><span>ON THE MENU</span><span>01 — PREMIXES</span></div><img className="hero-food" src="/images/dosa.jpg" alt="Crisp dosa with sambar and chutneys, served on a blue plate" fetchPriority="high" /><div className="hero-photo-caption"><div><span>THE EVERYDAY FAVOURITE</span><strong>A crisp start.</strong></div><a href="#shop" aria-label="Shop our premixes"><ArrowUpRight size={28} /></a></div></div></div></section>
      <section className="pantry-index container" aria-label="Shop by category">{["Premixes"].map((c, i) => <a href="#shop" key={c} onClick={() => setCategory(c)}><span>0{i + 1}</span><strong>{c}</strong><ArrowUpRight size={22} /></a>)}</section>
      <section className="catalogue container" id="shop"><div className="section-top"><div><div className="eyebrow">STOCK YOUR SHELF</div><h2>The pantry collection<span className="heading-dot">.</span></h2><p>Make it at home. Or let us do the cooking.</p></div><span className="collection-count">{products.filter(p => p.active !== false).length.toString().padStart(2, "0")}<small>PRODUCTS TO EXPLORE</small></span></div><div className="catalogue-toolbar"><div className="categories">{["All products", "Premixes"].map(c => <button className={category === c ? "selected" : ""} key={c} onClick={() => setCategory(c)}>{c === "All products" ? <SlidersHorizontal size={15} /> : <Heart size={15} />}{c}</button>)}</div><div className="catalogue-tools"><button className="icon-button" aria-label="Search the collection" onClick={() => setSearchOpen(!searchOpen)}><Search size={17} /></button><label className="sort">Sort by: <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div></div>{searchOpen && <div className="search-box"><Search size={19} /><input autoFocus aria-label="Search catalogue" placeholder="Search premixes…" value={search} onChange={e => setSearch(e.target.value)} /><button aria-label="Clear search" className="icon-button" onClick={() => { setSearch(""); setSearchOpen(false); }}><X size={18} /></button></div>}
      <div className="product-grid">{visible.map(p => <article className="product-card" key={p.id}><button className="product-photo" onClick={() => { setDetail(p); open("detail"); }} aria-label={`View ${p.name}`}><img src={p.image} alt={p.name} />{p.badge && <span className={`product-badge ${p.badge === "NEW" ? "new" : ""}`}>{p.badge}</span>}{p.secondImage && <span className="photo-multi-badge">2 photos</span>}<span className="photo-link"><ArrowUpRight size={20} /></span></button><div className="product-meta"><span>READY-TO-MAKE PREMIX</span><span>{p.weight}</span></div><button className="product-name" onClick={() => { setDetail(p); open("detail"); }}>{p.name}</button><p className="product-description">{p.description.split(".")[0]}.</p><div className="product-bottom"><strong>{money(p.price)}<small> / pack</small></strong><button disabled={busy} className={cart[p.id] ? "add-button added" : "add-button"} onClick={() => changeCart(p.id, (cart[p.id] || 0) + 1)}>{cart[p.id] ? `In bag (${cart[p.id]})` : "Add to bag"}<Plus size={16} /></button></div></article>)}</div>{!visible.length && <div className="empty"><Search /><h3>No products found.</h3><p>Try a different search or browse all products.</p><button className="primary-button" onClick={() => { setSearch(""); setCategory("All products"); }}>Show all products</button></div>}<div className="catalogue-foot"><span><ShieldCheck size={16} /> Pay at your doorstep. All orders are cash on delivery.</span>{preview && <span className="preview-label">Sample catalogue · Preview</span>}</div></section>
      <section className="story container" id="story"><div className="story-visual"><img src="/images/idli.jpg" alt="Idlis served with coconut chutney" /><span className="image-credit">A FAMILIAR PLACE TO START.</span></div><div className="story-copy"><div className="eyebrow">A NOTE FROM OUR KITCHEN</div><h2>Keep the food.<br />Skip the fuss.</h2><p>Some days call for warm homemade dishes made without the long prep.</p><p>Kitchen Crisp brings wholesome premixes straight to your table: quick, simple, and packed with comfort. Choose what you’re craving, and put the kettle on.</p><a href="#shop" className="text-link">Find your cupboard staples <ArrowRight size={18} /></a></div></section>
      <section className="how-section" id="how"><div className="container"><div className="how-heading"><div className="eyebrow">FROM SHELF TO TABLE</div><h2>Three steps.<br />Then, eat.</h2></div><div className="steps"><div><span className="step-number">01</span><h3>Choose your favourites.</h3><p>Pick your favourite premix. Add it to your bag.</p></div><div><span className="step-number">02</span><h3>Tell us where.</h3><p>Add your address. We’ll confirm by email. Pay cash when it arrives.</p></div><div><span className="step-number">03</span><h3>Cook or tuck in.</h3><p>Prepare your premix using the pack instructions. Fresh, hot, and ready in minutes.</p></div></div></div></section>
      <section className="faq-section container" id="faq"><div><div className="eyebrow">BEFORE YOU ORDER</div><h2>Let’s clear<br />a few things up.</h2><p>For anything else, message us directly on WhatsApp.</p><a className="text-link" href="https://wa.me/919836008471?text=Hi%20Kitchen%20Crisp!%20I%20have%20a%20question" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> WhatsApp: 9836008471 <ArrowUpRight size={16} /></a></div><div className="faqs">{faqs.map(([q, a], i) => <div key={q}><button aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>{q}{faq === i ? <Minus size={18} /> : <Plus size={18} />}</button>{faq === i && <p>{a}</p>}</div>)}</div></section>
    </main>}
    <footer><div className="container footer-main"><div><Brand /><p>Wholesome kitchen premixes.<br />Quick, easy & everyday comfort.</p></div><div><h4>EXPLORE</h4><a href="/#shop">Our collection</a><a href="/#story">Our story</a><a href="/#how">How it works</a></div><div><h4>HERE TO HELP</h4><a href="/#faq">FAQs & delivery</a><button onClick={() => open("privacy")}>Privacy & your data</button><a href="/admin">Admin portal</a><a href="/images/credits.html">Photo credits</a></div><div><h4>CONTACT THE KITCHEN</h4><a className="footer-mail" href="https://wa.me/919836008471?text=Hi%20Kitchen%20Crisp!" target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp: 9836008471 <ArrowUpRight size={16} /></a><a className="footer-mail" href="mailto:kitchen5062001crisp@gmail.com"><Mail size={16} /> Email us <ArrowUpRight size={16} /></a><span className="cod"><CheckCircle2 size={14} /> Cash on delivery available</span></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Kitchen Crisp. Made with care.</span><span>KEEP SOMETHING GOOD IN THE CUPBOARD.</span></div></footer>
    {toast && <div className="toast" role="status"><CheckCircle2 size={19} />{toast}<button aria-label="Dismiss notification" onClick={() => setToast("")}><X size={16} /></button></div>}
    {modal === "detail" && detail && <Modal title={detail.name} close={() => setModal(null)} wide><div className="detail-layout"><ProductCarousel images={[detail.image, detail.secondImage || ""].filter(Boolean)} name={detail.name} /><div><div className="eyebrow">Premix · {detail.category} · {detail.weight}</div><p>{detail.description}</p><p className="muted">Prepare using the pack instructions. Check ingredients and allergens before use. Contact us before ordering for dietary questions.</p><h3>{money(detail.price)}</h3><button className="primary-button" disabled={busy} onClick={() => changeCart(detail.id, (cart[detail.id] || 0) + 1)}>Add to bag <Plus size={18} /></button><div className="info-note"><Truck size={18} />Flexible delivery charges. Cash on delivery.</div></div></div></Modal>}
    {modal === "auth" && <Modal title={authStep ? "Check your inbox" : authMode === "signup" ? "Create your account" : authMode === "reset" ? "Reset your password" : "Welcome back"} close={() => setModal(null)}><p className="modal-intro">{authStep ? `Enter the six-digit code sent to ${authEmail}. It’s valid for 10 minutes. Please check your spam or junk folder if it doesn't appear in your inbox.` : authMode === "reset" ? "Enter your email and we’ll send a code to reset your password." : "Sign in to save your bag and place an order."}</p>{!authStep && <div className="auth-tabs"><button className={authMode === "login" ? "selected" : ""} onClick={() => { setAuthMode("login"); setError(""); }}>Sign in</button><button className={authMode === "signup" ? "selected" : ""} onClick={() => { setAuthMode("signup"); setError(""); }}>Create account</button></div>}<form onSubmit={authenticate} className="form">{!authStep ? <><label>Email address<input name="email" type="email" required autoComplete="email" placeholder="you@example.com" defaultValue={authEmail} /></label>{authMode !== "reset" && <label>Password<input name="password" type="password" required minLength={authMode === "signup" ? 8 : 1} maxLength={128} autoComplete={authMode === "signup" ? "new-password" : "current-password"} placeholder={authMode === "signup" ? "At least 8 characters" : "Your password"} /></label>}</> : <><label>Verification code<input className="otp-input" name="code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} required autoComplete="one-time-code" placeholder="000000" /></label>{authMode === "reset" && <label>New password<input name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" placeholder="At least 8 characters" /></label>}</>}{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy}>{busy ? "One moment…" : authStep ? "Verify & continue" : "Continue"}<ArrowRight size={17} /></button></form><button className="plain-link" disabled={busy} onClick={() => { setAuthStep(false); setAuthMode(authStep ? authMode : "reset"); setError(""); }}>{authStep ? "Change email or request a new code" : "Forgot your password?"}</button><p className="secure-note"><ShieldCheck size={15} />Every sign-in is protected by email verification.</p></Modal>}
    {modal === "cart" && <Modal title={`Your bag (${count})`} close={() => setModal(null)}>{!cartItems.length ? <div className="empty"><ShoppingBag size={38} /><h3>Your bag is empty.</h3><p>Browse premixes to get started.</p><button className="primary-button" onClick={() => { setModal(null); window.location.href = "/#shop"; }}>Explore the collection <ArrowRight size={18} /></button></div> : <><div className="free-shipping"><Truck size={18} />Flexible delivery charges based on your location. Cash on delivery.</div><div className="cart-items">{cartItems.map(p => <div className="cart-item" key={p.id}><img src={p.image} alt={p.name} /><div><h3>{p.name}</h3><span>{p.weight} · {p.active === false ? "Unavailable — remove to continue" : money(p.price)}</span><div className="quantity"><button disabled={busy} aria-label={`Remove one ${p.name}`} onClick={() => changeCart(p.id, p.quantity - 1)}><Minus size={14} /></button><span>{p.quantity}</span><button aria-label={`Add one ${p.name}`} onClick={() => changeCart(p.id, p.quantity + 1)} disabled={busy || p.active === false}><Plus size={14} /></button></div></div><strong>{money(p.price * p.quantity)}</strong></div>)}</div><div className="totals"><span>Subtotal<b>{money(totals.subtotal)}</b></span><span>Delivery<b>Flexible</b></span><span className="total">Total<b>{money(totals.total)}</b></span></div><button className="primary-button full" disabled={busy} onClick={async () => { if (!user) { setAuthMode("login"); setAuthStep(false); open("auth"); } else { try { await refreshCart(); open("checkout"); } catch (e) { message((e as Error).message); } } }}> {user ? "Continue to delivery" : "Sign in to checkout"}<ArrowRight size={18} /></button><p className="secure-note"><ShieldCheck size={16} />Cash on delivery. No online payment needed.</p></>}</Modal>}
    {modal === "checkout" && <Modal title="Delivery details" close={() => setModal("cart")}><p className="modal-intro">We’ll confirm your order and delivery details by email. Pay {money(totals.total)} + flexible delivery when it arrives.</p><form className="form" onSubmit={checkout}><div className="form-row"><label>Full name<input name="name" required defaultValue={user?.name} autoComplete="name" minLength={2} maxLength={80} /></label><label>Mobile number<input name="phone" required pattern="[6-9][0-9]{9}" maxLength={10} inputMode="tel" autoComplete="tel-national" placeholder="10-digit number" /></label></div><label>Delivery address<textarea name="address" required minLength={8} maxLength={500} autoComplete="street-address" placeholder="House / flat, street, area and landmark" /></label><div className="form-row"><label>City<input name="city" required minLength={2} maxLength={80} autoComplete="address-level2" /></label><label>State<input name="state" required minLength={2} maxLength={80} autoComplete="address-level1" /></label></div><label>PIN code<input name="pincode" required pattern="[1-9][0-9]{5}" maxLength={6} inputMode="numeric" autoComplete="postal-code" /></label><label>Delivery notes <small>(optional)</small><textarea name="notes" maxLength={500} placeholder="Anything we should know?" /></label><div className="info-note"><CheckCircle2 size={20} /><div><b>Cash on delivery · Flexible delivery</b><br />Our team will contact you at {user?.email}.</div></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={busy || !cartItems.length}>{busy ? "Placing your order…" : `Place COD order · ${money(totals.total)}`}<ArrowRight size={17} /></button></form></Modal>}
    {modal === "success" && success && <Modal title="Order received" close={() => setModal(null)}><div className="empty"><CheckCircle2 size={52} /><h3>Thank you, {success.name.split(" ")[0]}!</h3><p>Your order <b>#{success.id.slice(-8).toUpperCase()}</b> has been received. We’ll email you to confirm delivery.</p><div className="info-note"><div><b>Cash on delivery · {money(success.total)}</b><br /><small>Check your spam folder if our confirmation email doesn’t appear in your inbox.</small></div></div><button className="primary-button" onClick={showOrders}>View my orders <ArrowRight size={17} /></button></div></Modal>}
    {modal === "account" && user && <Modal title={`Hello, ${user.name.split(" ")[0]}`} close={() => setModal(null)}><p className="modal-intro">{user.email}</p><div className="account-actions"><button onClick={showOrders}><Package size={20} />My orders<ArrowRight size={18} /></button>{user.role === "ADMIN" && <a href="/admin"><SlidersHorizontal size={20} />Manage the kitchen<ArrowRight size={18} /></a>}<button onClick={async () => { try { await api("auth/logout", "POST"); setUser(null); setCart({}); setModal(null); message("You’re signed out."); } catch (e) { message((e as Error).message); } }}><UserRound size={20} />Sign out<ArrowRight size={18} /></button></div></Modal>}
    {modal === "orders" && <Modal title="Your orders" wide close={() => setModal(null)}>{!orders.length ? <div className="empty"><Package /><h3>No orders yet.</h3><p>You haven’t placed an order yet.</p></div> : orders.map(order => <OrderCard key={order.id} order={order} />)}</Modal>}
    {modal === "privacy" && <Modal title="Your data, treated with care" close={() => setModal(null)}><div className="policy"><p>Kitchen Crisp uses your name, email, phone number and delivery address to manage your account and fulfil orders. When you add an item to your saved cart, the store admins may receive an email with your name, email and the items added.</p><p>Verification codes and order updates are sent by email. We store order details, including the prices at the time of purchase, for order support.</p><p>To ask about your data or request account deletion, email <a href="mailto:kitchen5062001crisp@gmail.com">kitchen5062001crisp@gmail.com</a>. Essential browser sessions keep you signed in; your shopping bag is also saved in this browser.</p></div></Modal>}
  </>;
}
function OrderCard({ order, admin, update }: { order: Order; admin?: boolean; update?: (id: string, status: string) => void }) { return <article className="order-card"><div className="order-top"><div><b>#{order.id.slice(-8).toUpperCase()}</b><small>{new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</small></div>{admin ? <select aria-label="Order status" value={order.status} onChange={e => update?.(order.id, e.target.value)}>{["PLACED", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"].map(s => <option key={s}>{s}</option>)}</select> : <span className="status-badge">{order.status.toLowerCase()}</span>}</div>{order.items.map((item, i) => <div className="order-line" key={i}><span>{item.productName} × {item.quantity}</span><b>{money(item.unitPrice * item.quantity)}</b></div>)}<div className="order-line"><span>Delivery</span><span>{order.shipping > 0 ? money(order.shipping) : "Flexible"}</span></div><div className="order-line total"><b>Cash on delivery</b><b>{money(order.total)}</b></div><p>{order.name} · {order.phone}<br />{order.address}, {order.city}, {order.state} – {order.pincode}{admin && <><br /><a href={`mailto:${order.user?.email}`}>{order.user?.email}</a></>}</p></article>; }
function Admin({ user, ready, signIn, notify, onUpdate }: { user: User | null; ready: boolean; signIn: () => void; notify: (m: string) => void; onUpdate: () => Promise<void> }) {
  const [tab, setTab] = useState("products"); const [products, setProducts] = useState<ShopProduct[]>([]); const [orders, setOrders] = useState<Order[]>([]); const [editing, setEditing] = useState<ShopProduct | null | undefined>(undefined); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [image, setImage] = useState(""); const [secondImage, setSecondImage] = useState(""); const [pending, setPending] = useState(0);
  async function load() { try { const [p, o, e] = await Promise.all([api("admin/products"), api("admin/orders"), api("admin/emails")]); setProducts(p.products); setOrders(o.orders); setPending(e.pending); } catch (e) { setError((e as Error).message); } }
  useEffect(() => { if (user?.role === "ADMIN") void load(); }, [user]);
  async function save(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); setError(""); const data = Object.fromEntries(new FormData(e.currentTarget)); try { await api(editing ? `admin/products/${editing.id}` : "admin/products", editing ? "PATCH" : "POST", { ...data, price: Math.round(Number(data.price) * 100), image, secondImage: secondImage ? secondImage : null, badge: data.badge || null, active: data.active === "on" }); setEditing(undefined); await load(); await onUpdate(); notify("Product saved. The storefront is up to date."); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }
  if (!ready) return <div className="empty">Loading your kitchen…</div>;
  if (user?.role !== "ADMIN") return <div className="empty admin-gate"><ShieldCheck size={45} /><div className="eyebrow">KITCHEN CRISP ADMIN</div><h1>The kitchen desk.</h1><p>{user ? "This account does not have admin access." : "Sign in with an authorised admin email and verify your one-time code to manage products and orders."}</p>{!user && <button className="primary-button" onClick={signIn}>Admin sign in <ArrowRight size={18} /></button>}<a href="/" className="text-link">Back to the shop</a></div>;
  return <><div className="section-top"><div><div className="eyebrow">YOUR KITCHEN, AT A GLANCE</div><h1>The kitchen desk.</h1><p>Welcome, {user.name}. Products, prices and orders in one place.</p></div><a className="text-link" href="/">View storefront <ArrowUpRight size={18} /></a></div><div className="admin-stats"><div><Package /><span>Products<strong>{products.length}</strong></span></div><div><ShoppingBag /><span>Orders<strong>{orders.length}</strong></span></div><div><Mail /><span>Pending emails<strong>{pending}</strong></span><button className="plain-link" disabled={busy} onClick={async () => { setBusy(true); try { await api("admin/emails", "POST"); await load(); notify("Pending email delivery retried."); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } }}>Retry</button></div></div><div className="admin-toolbar"><div className="categories"><button className={tab === "products" ? "selected" : ""} onClick={() => setTab("products")}>Products</button><button className={tab === "orders" ? "selected" : ""} onClick={() => setTab("orders")}>Orders</button></div>{tab === "products" && <button className="primary-button" onClick={() => { setEditing(null); setImage(""); setSecondImage(""); setError(""); }}>Add product <Plus size={17} /></button>}</div>{error && editing === undefined && <p className="form-error" role="alert">{error}</p>}{tab === "products" ? <div className="admin-products">{products.map(p => <div key={p.id}><img src={p.image} alt={p.name} /><span><b>{p.name}</b><small>{p.weight} · {p.active ? "Visible" : "Hidden"}{p.secondImage ? " · 2 photos" : ""}</small></span><strong>{money(p.price)}</strong><button className="add-button" onClick={() => { setEditing(p); setImage(p.image); setSecondImage(p.secondImage || ""); setError(""); }}>Edit <ArrowUpRight size={15} /></button></div>)}</div> : orders.length ? <div className="admin-orders">{orders.map(o => <OrderCard admin key={o.id} order={o} update={async (id, status) => { try { await api(`admin/orders/${id}`, "PATCH", { status }); await load(); notify("Order updated and customer email queued."); } catch (e) { setError((e as Error).message); } }} />)}</div> : <div className="empty"><ShoppingBag /><h3>No orders yet.</h3><p>New cash-on-delivery orders will appear here.</p></div>}{editing !== undefined && <Modal title={editing ? "Edit your product" : "Add a product"} close={() => setEditing(undefined)}><form className="form" onSubmit={save}><label>Product name<input name="name" required minLength={2} maxLength={100} defaultValue={editing?.name} /></label><label>Description<textarea name="description" required minLength={10} maxLength={2000} defaultValue={editing?.description} /></label><div className="form-row"><label>Price in rupees<input name="price" type="number" min="1" max="100000" step="0.01" required defaultValue={editing ? editing.price / 100 : undefined} /></label><label>Pack size / quantity<input name="weight" required maxLength={40} defaultValue={editing?.weight || "250 g"} /></label></div><label>Product type<select name="productType" defaultValue="PREMIX"><option value="PREMIX">Premix — requires preparation</option></select></label><label>Category<select name="category" defaultValue={editing?.category || "Premixes"}>{productCategories.map(c => <option key={c}>{c}</option>)}</select></label><label>Product badge <small>(optional)</small><input name="badge" maxLength={40} defaultValue={editing?.badge || ""} placeholder="e.g. BESTSELLER" /></label><div className="image-field-block"><label>Primary Image URL<input value={image} onChange={e => setImage(e.target.value)} placeholder="https://… or upload below" required /></label><label>Or upload primary image <small>(JPG, PNG, WebP · max 1 MB)</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 1000000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Choose a JPG, PNG or WebP image below 1 MB."); return; } const reader = new FileReader(); reader.onload = () => setImage(String(reader.result)); reader.readAsDataURL(file); }} /></label>{image && <img className="upload-preview" src={image} alt="Primary image preview" />}</div><div className="image-field-block"><label>Second Image URL <small>(optional)</small><input value={secondImage} onChange={e => setSecondImage(e.target.value)} placeholder="https://… or upload below (optional)" /></label><label>Or upload second image <small>(optional · JPG, PNG, WebP · max 1 MB)</small><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 1000000 || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Choose a JPG, PNG or WebP image below 1 MB."); return; } const reader = new FileReader(); reader.onload = () => setSecondImage(String(reader.result)); reader.readAsDataURL(file); }} /></label>{secondImage && <div className="preview-with-remove"><img className="upload-preview" src={secondImage} alt="Second image preview" /><button type="button" className="plain-link" onClick={() => setSecondImage("")}>Remove second image</button></div>}</div><label className="checkbox"><input type="checkbox" name="active" defaultChecked={editing?.active ?? true} />Visible on storefront</label>{error && <p className="form-error" role="alert">{error}</p>}<div className="info-note">Previous orders keep their original product names and prices.</div><button className="primary-button" disabled={busy}>{busy ? "Saving…" : "Save product"}<Check size={18} /></button></form></Modal>}</>;
}
