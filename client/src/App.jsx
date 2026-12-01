import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Search, Plus, Minus, X, Clock3, Bike, Leaf, ArrowRight, CheckCircle2, UtensilsCrossed } from "lucide-react";

const money = value => `₹${Number(value).toFixed(0)}`;
const categories = ["All", "Pizza", "Burgers", "Bowls", "Desserts", "Drinks"];

function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" });
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  useEffect(() => {
    fetch("/api/products")
      .then(r => { if (!r.ok) throw new Error("Could not load menu"); return r.json(); })
      .then(setProducts)
      .catch(() => setError("Couldn't connect to the menu. Check that the API and MongoDB are running."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => products.filter(p =>
    (category === "All" || p.category === category) &&
    `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase())
  ), [products, category, query]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 30;
  const total = subtotal + deliveryFee;

  function add(product) {
    setCart(current => {
      const found = current.find(item => item._id === product._id);
      return found
        ? current.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }];
    });
  }
  function changeQuantity(id, amount) {
    setCart(current => current.map(item => item._id === id ? { ...item, quantity: item.quantity + amount } : item).filter(item => item.quantity > 0));
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: cart.map(item => ({ productId: item._id, quantity: item.quantity }))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Order could not be placed.");
      setSuccessOrder(data.order);
      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);
      setCustomer({ name: "", phone: "", address: "" });
    } catch (e) { setError(e.message); }
    finally { setPlacing(false); }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark"><UtensilsCrossed size={20}/></span>quick<span>Bite</span></a>
        <nav><a href="#menu">Menu</a><a href="#why-us">Why QuickBite?</a></nav>
        <button className="cart-button" onClick={() => setCartOpen(true)}><ShoppingBag size={18}/> <span>Cart</span><b>{count}</b></button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span></span> FRESHLY MADE, QUICKLY DELIVERED</div>
            <h1>Good food.<br/><em>Good mood.</em></h1>
            <p>Your cravings called. We’ve got something delicious, made fresh and delivered right to your door.</p>
            <a className="primary-link" href="#menu">Explore the menu <ArrowRight size={17}/></a>
            <div className="hero-perks"><span><Clock3 size={16}/> 30–40 min delivery</span><span><Leaf size={16}/> Fresh ingredients</span></div>
          </div>
          <div className="hero-art">
            <div className="hero-image-wrap"><img src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000" onError={e => e.currentTarget.src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000"} alt="Freshly prepared pizza"/></div>
            <div className="floating-note"><span>✦</span><div><strong>Made with love</strong><small>Fresh in every bite</small></div></div>
            <div className="round-stamp">TASTY<br/>EVERY<br/>DAY</div>
          </div>
        </section>

        <section className="trust-strip" id="why-us">
          <div><span className="trust-icon">✦</span><strong>Freshly prepared</strong><small>Made when you order</small></div>
          <div><span className="trust-icon">♧</span><strong>Quality ingredients</strong><small>Good food, no shortcuts</small></div>
          <div><span className="trust-icon"><Bike size={22}/></span><strong>Fast delivery</strong><small>At your doorstep</small></div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Explore our menu<span>.</span></h2><p>Something for every craving.</p></div>
            <label className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search dishes..." /></label>
          </div>
          <div className="category-row">{categories.map(item => <button key={item} className={category === item ? "category active" : "category"} onClick={() => setCategory(item)}>{item}</button>)}</div>
          {error && !successOrder && <div className="notice error">{error}</div>}
          {loading ? <div className="empty-state">Loading fresh picks...</div> :
            filtered.length === 0 ? <div className="empty-state">No dishes found. Try another search.</div> :
            <div className="product-grid">{filtered.map(product => <article className="food-card" key={product._id}>
              <div className="food-image"><img src={product.image} alt={product.name} loading="lazy"/>{product.popular && <span className="popular-tag">POPULAR</span>}<button className="add-button" onClick={() => add(product)} aria-label={`Add ${product.name}`}><Plus size={20}/></button></div>
              <div className="food-info"><div className="food-meta"><span>{product.category}</span><span>★ 4.8</span></div><h3>{product.name}</h3><p>{product.description}</p><strong>{money(product.price)}</strong></div>
            </article>)}</div>
          }
        </section>
      </main>

      <footer><a className="brand" href="#"><span className="brand-mark"><UtensilsCrossed size={18}/></span>quick<span>Bite</span></a><p>Made for food lovers. © {new Date().getFullYear()} QuickBite.</p><span>Eat well. Feel good.</span></footer>

      {cartOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCartOpen(false)}><aside className="drawer">
        <div className="drawer-head"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your cart ({count})</h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>
        {cart.length === 0 ? <div className="empty-state">Your cart is empty.<br/>Find something delicious!</div> : <>
          <div className="cart-items">{cart.map(item => <div className="cart-item" key={item._id}><img src={item.image} alt=""/><div className="cart-item-info"><strong>{item.name}</strong><span>{money(item.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item._id, -1)}><Minus size={13}/></button><b>{item.quantity}</b><button onClick={() => changeQuantity(item._id, 1)}><Plus size={13}/></button></div></div><strong>{money(item.price * item.quantity)}</strong></div>)}</div>
          <div className="bill"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Delivery</span><b>{deliveryFee ? money(deliveryFee) : "FREE"}</b></div><div className="bill-total"><span>Total</span><b>{money(total)}</b></div><small>{subtotal >= 499 ? "You unlocked free delivery!" : `Add ${money(499 - subtotal)} more for free delivery.`}</small></div>
          <button className="checkout-button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17}/></button>
        </>}
      </aside></div>}

      {checkoutOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCheckoutOpen(false)}><section className="checkout-modal">
        <div className="drawer-head"><div><span className="eyebrow">ALMOST THERE</span><h2>Delivery details</h2></div><button className="icon-button" onClick={() => setCheckoutOpen(false)}><X/></button></div>
        <form onSubmit={placeOrder} className="checkout-form">
          <label>Full name<input required minLength="2" value={customer.name} onChange={e => setCustomer({...customer, name:e.target.value})} placeholder="Your name"/></label>
          <label>Phone number<input required type="tel" pattern="[+0-9 -]{8,15}" value={customer.phone} onChange={e => setCustomer({...customer, phone:e.target.value})} placeholder="10-digit mobile number"/></label>
          <label>Delivery address<textarea required minLength="8" rows="3" value={customer.address} onChange={e => setCustomer({...customer, address:e.target.value})} placeholder="House / flat, street, area, city"/></label>
          <div className="payment-note"><span>💵</span><div><strong>Cash on delivery</strong><small>Pay when your order arrives.</small></div></div>
          {error && <div className="notice error">{error}</div>}
          <div className="checkout-total"><span>Amount to pay</span><strong>{money(total)}</strong></div>
          <button className="checkout-button" disabled={placing}>{placing ? "Placing order..." : "Place my order"} <ArrowRight size={17}/></button>
        </form>
      </section></div>}

      {successOrder && <div className="overlay"><section className="success-modal"><CheckCircle2 size={52}/><div className="eyebrow">ORDER CONFIRMED</div><h2>You're all set!</h2><p>Thanks, {successOrder.customer.name}. Your order has been placed.</p><div className="order-reference">Order ID <strong>{successOrder._id}</strong></div><div className="success-total">Total paid on delivery <strong>{money(successOrder.total)}</strong></div><button className="checkout-button" onClick={() => setSuccessOrder(null)}>Back to menu</button></section></div>}
    </div>
  );
}

export default App;
