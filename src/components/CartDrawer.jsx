import { useEffect, useState } from 'react';
import { api, money } from '../lib/api.js';

export default function CartDrawer({
  open,
  lines,
  totals,
  fulfillment,
  onFulfillment,
  onQty,
  onRemove,
  onClose,
  onOrderPlaced,
  onTrack,
  order,
  deliveryFee,
  onClear,
}) {
  const [form, setForm] = useState({ name: '', phone: '', address: '', notes: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('drawer-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('drawer-open');
    };
  }, [open, onClose]);

  useEffect(() => {
    if (order) setError('');
  }, [order]);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = {
        items: lines.map((line) => ({
          itemId: line.itemId,
          sizeId: line.sizeId,
          qty: line.qty,
        })),
        fulfillment,
        customer: form,
      };
      const data = await api('/api/orders', { method: 'POST', body: JSON.stringify(payload) });
      onOrderPlaced(data.order);
      setForm({ name: '', phone: '', address: '', notes: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`drawer-shell ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="drawer-scrim" aria-label="Close cart" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Your order">
        <header className="drawer-head">
          <div>
            <p className="eyebrow">Your order</p>
            <h2>{order ? 'Order confirmed' : `${totals.count} item${totals.count === 1 ? '' : 's'}`}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close cart">
            ✕
          </button>
        </header>

        {order ? (
          <div className="drawer-body">
            <div className="confirmation">
              <span className="confirmation-mark">✓</span>
              <h3>Grazie, {order.customer.name.split(' ')[0]}!</h3>
              <p>
                Your order is in the kitchen. {order.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} in
                about {order.readyInMinutes} minutes.
              </p>
              <div className="confirmation-code">
                <span>Order code</span>
                <strong>{order.code}</strong>
              </div>
              <ul className="confirmation-lines">
                {order.lines.map((line) => (
                  <li key={`${line.itemId}-${line.sizeId || 'std'}`}>
                    <span>
                      {line.qty} × {line.name}
                      {line.sizeLabel ? ` · ${line.sizeLabel}` : ''}
                    </span>
                    <span>{money(line.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="confirmation-total">
                <span>Total paid on {order.fulfillment === 'delivery' ? 'delivery' : 'pickup'}</span>
                <strong>{money(order.total)}</strong>
              </div>
              <div className="confirmation-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onTrack(order.code);
                    onClose();
                  }}
                >
                  Track this order
                </button>
                <button type="button" className="btn btn-ghost" onClick={onClear}>
                  Order something else
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form className="drawer-body" onSubmit={submit}>
            {lines.length === 0 ? (
              <div className="empty-cart">
                <p>Your cart is empty.</p>
                <button type="button" className="btn btn-primary" onClick={onClose}>
                  Browse the menu
                </button>
              </div>
            ) : (
              <>
                <ul className="cart-lines">
                  {lines.map((line) => (
                    <li key={line.key} className="cart-line">
                      <div className="cart-line-info">
                        <strong>{line.name}</strong>
                        <span className="cart-line-meta">
                          {line.sizeLabel ? `${line.sizeLabel} · ` : ''}
                          {money(line.unitPrice)}
                        </span>
                      </div>
                      <div className="qty">
                        <button
                          type="button"
                          aria-label={`Decrease ${line.name}`}
                          onClick={() => onQty(line.key, line.qty - 1)}
                        >
                          −
                        </button>
                        <span>{line.qty}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${line.name}`}
                          onClick={() => onQty(line.key, line.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                      <div className="cart-line-total">
                        <strong>{money(line.lineTotal)}</strong>
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => onRemove(line.key)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="fulfillment">
                  <div className="segmented" role="group" aria-label="Delivery or pickup">
                    <button
                      type="button"
                      className={fulfillment === 'delivery' ? 'is-active' : ''}
                      onClick={() => onFulfillment('delivery')}
                    >
                      Delivery
                    </button>
                    <button
                      type="button"
                      className={fulfillment === 'pickup' ? 'is-active' : ''}
                      onClick={() => onFulfillment('pickup')}
                    >
                      Pickup
                    </button>
                  </div>
                  <p className="fulfillment-note">
                    {fulfillment === 'delivery'
                      ? totals.deliveryFee > 0
                        ? `Delivery ${money(deliveryFee)} · add ${money(totals.missingForFreeDelivery)} for free delivery`
                        : 'Free delivery unlocked 🎉'
                      : 'Collect at Via Sultra 12, ready in about 25 minutes'}
                  </p>
                </div>

                <div className="fields">
                  <label className="field">
                    <span>Name</span>
                    <input
                      type="text"
                      value={form.name}
                      onChange={update('name')}
                      autoComplete="name"
                      placeholder="Giulia Rossi"
                      required
                    />
                  </label>
                  <label className="field">
                    <span>Phone</span>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={update('phone')}
                      autoComplete="tel"
                      placeholder="+39 333 123 4567"
                      required
                    />
                  </label>
                  {fulfillment === 'delivery' && (
                    <label className="field">
                      <span>Delivery address</span>
                      <input
                        type="text"
                        value={form.address}
                        onChange={update('address')}
                        autoComplete="street-address"
                        placeholder="Via Roma 12, Scala B, interno 3"
                        required
                      />
                    </label>
                  )}
                  <label className="field">
                    <span>Notes for the kitchen (optional)</span>
                    <textarea
                      rows="2"
                      value={form.notes}
                      onChange={update('notes')}
                      placeholder="Ring the bell twice, no chilli on the diavola…"
                    />
                  </label>
                </div>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="drawer-totals">
                  <div>
                    <span>Subtotal</span>
                    <span>{money(totals.subtotal)}</span>
                  </div>
                  <div>
                    <span>Delivery</span>
                    <span>{totals.deliveryFee === 0 ? 'Free' : money(totals.deliveryFee)}</span>
                  </div>
                  <div className="grand-total">
                    <span>Total</span>
                    <strong>{money(totals.total)}</strong>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                  {busy ? 'Sending to the kitchen…' : `Place order · ${money(totals.total)}`}
                </button>
                <p className="pay-note">Pay on delivery or at the counter. No card details needed.</p>
              </>
            )}
          </form>
        )}
      </aside>
    </div>
  );
}
