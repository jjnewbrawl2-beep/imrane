import { useEffect, useMemo, useState } from 'react';
import { api, money } from './lib/api.js';
import { buildLines, buildTotals, cartKey, loadCart, CART_STORAGE_KEY } from './lib/cart.js';
import MenuSection from './components/MenuSection.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import ReservationForm from './components/ReservationForm.jsx';
import OrderTracking from './components/OrderTracking.jsx';
import PizzaArt from './components/PizzaArt.jsx';

export default function App() {
  const [menu, setMenu] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [cart, setCart] = useState(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState('delivery');
  const [order, setOrder] = useState(null);
  const [trackCode, setTrackCode] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    let cancelled = false;
    api('/api/menu')
      .then((data) => {
        if (!cancelled) setMenu(data);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(error.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* storage may be unavailable; the cart still works in memory */
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const itemsById = useMemo(
    () => Object.fromEntries((menu?.items || []).map((item) => [item.id, item])),
    [menu],
  );

  const lines = useMemo(() => buildLines(cart, itemsById), [cart, itemsById]);
  const totals = useMemo(
    () =>
      menu
        ? buildTotals(lines, fulfillment, menu.deliveryFee, menu.freeDeliveryThreshold)
        : { count: 0, subtotal: 0, deliveryFee: 0, total: 0, missingForFreeDelivery: 0, freeFrom: 0 },
    [lines, fulfillment, menu],
  );

  function addToCart(itemId, sizeId) {
    const key = cartKey(itemId, sizeId);
    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key ? { ...line, qty: Math.min(20, line.qty + 1) } : line,
        );
      }
      return [...current, { key, itemId, sizeId: sizeId || null, qty: 1 }];
    });
    const item = itemsById[itemId];
    setToast(`${item ? item.name : 'Item'} added to your cart`);
  }

  function changeQty(key, qty) {
    if (qty < 1) {
      setCart((current) => current.filter((line) => line.key !== key));
      return;
    }
    setCart((current) =>
      current.map((line) => (line.key === key ? { ...line, qty: Math.min(20, qty) } : line)),
    );
  }

  function removeLine(key) {
    setCart((current) => current.filter((line) => line.key !== key));
  }

  function clearCart() {
    setCart([]);
    setOrder(null);
  }

  return (
    <div className="page" id="top">
      <header className="site-header">
        <a className="brand" href="#top">
          <span className="brand-mark">
            <PizzaArt />
          </span>
          <span className="brand-text">
            Sultra<em>Pizza</em>
          </span>
        </a>
        <nav className="nav-links" aria-label="Main">
          <a href="#menu">Menu</a>
          <a href="#story">Our oven</a>
          <a href="#reserve">Book a table</a>
          <a href="#track">Track order</a>
        </nav>
        <button type="button" className="cart-button" onClick={() => setCartOpen(true)}>
          <span>Cart</span>
          <span className="cart-count">{totals.count}</span>
        </button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Naples, wood-fired, since 1987</p>
            <h1>
              Pizza with a little <span className="accent">sultry</span> attitude.
            </h1>
            <p className="lede">
              SultraPizza is a small family pizzeria: 48-hour dough, San Marzano tomatoes and a
              wood oven that never really cools down. Order for delivery, collect it hot, or take a
              seat at the marble counter.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#menu">
                Order online
              </a>
              <a className="btn btn-ghost" href="#reserve">
                Book a table
              </a>
            </div>
            <dl className="hero-facts">
              <div>
                <dt>Delivery</dt>
                <dd>35–45 min</dd>
              </div>
              <div>
                <dt>Pickup</dt>
                <dd>20–25 min</dd>
              </div>
              <div>
                <dt>Free delivery</dt>
                <dd>over {menu ? money(menu.freeDeliveryThreshold) : '€25.00'}</dd>
              </div>
            </dl>
          </div>
          <div className="hero-art">
            <div className="hero-glow" />
            <PizzaArt />
            <span className="hero-badge">450 °C · 90 seconds</span>
          </div>
        </section>

        {loadError && (
          <p className="load-error" role="alert">
            We could not load the menu ({loadError}). Please refresh the page.
          </p>
        )}

        {menu ? (
          <MenuSection menu={menu} cart={cart} onAdd={addToCart} />
        ) : (
          !loadError && (
            <section className="section">
              <div className="skeleton-grid" aria-label="Loading the menu">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="skeleton-card" />
                ))}
              </div>
            </section>
          )
        )}

        <section id="story" className="section story">
          <div className="story-copy">
            <p className="eyebrow">Our oven</p>
            <h2 className="section-title">Dough, fire, patience.</h2>
            <p>
              We mix the dough at midnight and let it rise slowly for two days, so the crust stays
              light and digestible. The oven is fed with oak and beech every morning and runs at
              450&nbsp;°C all evening — one pizza, ninety seconds, a leopard-spotted rim.
            </p>
            <p>
              Everything else follows the same rule: few ingredients, the best ones we can find.
              Fior di latte from Agerola, tomatoes from a single farm near Salerno, olive oil from
              the family grove in Puglia.
            </p>
            <ul className="story-list">
              <li>Wood-fired oven, no gas, no shortcuts</li>
              <li>Dough proved for 48 hours</li>
              <li>Vegetarian and vegan options on every section</li>
            </ul>
          </div>
          <div className="story-stats">
            <div className="stat">
              <strong>48h</strong>
              <span>dough proved slowly</span>
            </div>
            <div className="stat">
              <strong>450°C</strong>
              <span>oak-fired oven</span>
            </div>
            <div className="stat">
              <strong>12</strong>
              <span>pizzas on the menu</span>
            </div>
            <div className="stat">
              <strong>1987</strong>
              <span>family run since</span>
            </div>
          </div>
        </section>

        <section id="reserve" className="section reserve">
          <div className="section-head">
            <p className="eyebrow">Book a table</p>
            <h2 className="section-title">Save your seat</h2>
            <p className="section-sub">
              We keep a handful of tables for walk-ins, but the marble counter fills fast on
              weekends. Book here and we will hold your table for 15 minutes.
            </p>
          </div>
          <ReservationForm />
        </section>

        <OrderTracking initialCode={trackCode} />
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <span className="brand-text">
            Sultra<em>Pizza</em>
          </span>
          <p>Via Sultra 12, 73100 Lecce · +39 0831 555 010 · ciao@sultrapizza.it</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Opening hours</h4>
            <p>Tue – Sun · 18:00 – 23:30</p>
            <p>Sat – Sun lunch · 12:00 – 15:00</p>
            <p>Monday closed</p>
          </div>
          <div>
            <h4>Ordering</h4>
            <p>Delivery in Lecce and San Lazzaro</p>
            <p>Pickup at the counter</p>
            <p>Pay on delivery or at the table</p>
          </div>
          <div>
            <h4>Follow</h4>
            <p>Instagram · @sultrapizza</p>
            <p>Facebook · SultraPizza Lecce</p>
          </div>
        </div>
        <p className="footer-legal">© {new Date().getFullYear()} SultraPizza. Made with dough and fire.</p>
      </footer>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        lines={lines}
        totals={totals}
        fulfillment={fulfillment}
        onFulfillment={setFulfillment}
        onQty={changeQty}
        onRemove={removeLine}
        onClose={() => setCartOpen(false)}
        onOrderPlaced={(placed) => {
          setOrder(placed);
          setCart([]);
        }}
        onTrack={(code) => {
          setTrackCode(code);
          setOrder(null);
          document.getElementById('track')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        order={order}
        deliveryFee={menu ? menu.deliveryFee : 3.5}
        onClear={() => {
          setOrder(null);
          setCartOpen(false);
        }}
      />
    </div>
  );
}
