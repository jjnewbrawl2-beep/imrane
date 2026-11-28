import { useState } from 'react';
import { money } from '../lib/api.js';

const TAG_LABELS = {
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  'vegan-option': 'Vegan option',
  spicy: 'Spicy',
};

export default function MenuSection({ menu, cart, onAdd }) {
  const [activeCategory, setActiveCategory] = useState(menu.categories[0].id);
  const [sizeChoice, setSizeChoice] = useState({});

  const items = menu.items.filter((item) => item.category === activeCategory);
  const category = menu.categories.find((entry) => entry.id === activeCategory);

  const sizeFor = (item) => sizeChoice[item.id] || (item.sizes ? item.sizes[0].id : null);
  const priceFor = (item) => {
    const size = item.sizes ? item.sizes.find((entry) => entry.id === sizeFor(item)) : null;
    return item.price + (size ? size.priceDelta : 0);
  };
  const qtyInCart = (itemId) =>
    cart.filter((line) => line.itemId === itemId).reduce((sum, line) => sum + line.qty, 0);

  return (
    <section id="menu" className="section menu-section">
      <div className="section-head">
        <p className="eyebrow">Order online</p>
        <h2 className="section-title">The SultraPizza menu</h2>
        <p className="section-sub">
          Every pizza is stretched by hand, topped to order and baked at 450&nbsp;°C for 90 seconds.
          Free delivery over {money(menu.freeDeliveryThreshold)}.
        </p>
      </div>

      <div className="menu-tabs" role="tablist" aria-label="Menu categories">
        {menu.categories.map((entry) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-selected={entry.id === activeCategory}
            className={`tab ${entry.id === activeCategory ? 'is-active' : ''}`}
            onClick={() => setActiveCategory(entry.id)}
          >
            {entry.name}
          </button>
        ))}
      </div>

      {category && <p className="menu-tagline">{category.tagline}</p>}

      <div className="dish-grid">
        {items.map((item) => {
          const inCart = qtyInCart(item.id);
          return (
            <article key={item.id} className="dish">
              <div className="dish-head">
                <h3 className="dish-name">
                  {item.name}
                  {item.popular && <span className="dish-star" title="Guest favourite">★</span>}
                </h3>
                <span className="dish-price">{money(priceFor(item))}</span>
              </div>
              <p className="dish-desc">{item.description}</p>
              <div className="dish-tags">
                {item.tags.map((tag) => (
                  <span key={tag} className={`tag tag-${tag}`}>
                    {TAG_LABELS[tag] || tag}
                  </span>
                ))}
                {inCart > 0 && <span className="tag tag-cart">{inCart} in cart</span>}
              </div>
              <div className="dish-actions">
                {item.sizes && (
                  <select
                    className="control control-size"
                    aria-label={`Size for ${item.name}`}
                    value={sizeFor(item)}
                    onChange={(event) =>
                      setSizeChoice((current) => ({ ...current, [item.id]: event.target.value }))
                    }
                  >
                    {item.sizes.map((size) => (
                      <option key={size.id} value={size.id}>
                        {size.label}
                        {size.priceDelta ? ` (+${money(size.priceDelta)})` : ''}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  className="btn btn-add"
                  onClick={() => onAdd(item.id, sizeFor(item))}
                >
                  Add to cart
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
