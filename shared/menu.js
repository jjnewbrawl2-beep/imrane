// Shared menu data: used by the API for authoritative pricing and by the UI for display.

export const CURRENCY = 'EUR';

export const DELIVERY_FEE = 3.5;
export const FREE_DELIVERY_THRESHOLD = 25;

export const CATEGORIES = [
  {
    id: 'pizze-classiche',
    name: 'Classic Pizzas',
    tagline: 'Tomato, fior di latte, 48-hour dough',
  },
  {
    id: 'pizze-speciali',
    name: 'Sultra Specials',
    tagline: 'Our signature combinations from the wood oven',
  },
  {
    id: 'antipasti',
    name: 'Starters',
    tagline: 'Small plates to open the table',
  },
  {
    id: 'dolci',
    name: 'Desserts',
    tagline: 'Made in house every morning',
  },
  {
    id: 'bevande',
    name: 'Drinks',
    tagline: 'Italian sodas, wine and coffee',
  },
];

const PIZZA_SIZES = [
  { id: 'classica', label: 'Classica · 32 cm', priceDelta: 0 },
  { id: 'grande', label: 'Grande · 40 cm', priceDelta: 4.5 },
];

export const MENU = [
  {
    id: 'marinara',
    category: 'pizze-classiche',
    name: 'Marinara Sultra',
    description: 'San Marzano tomato, garlic, oregano, extra virgin olive oil. No cheese, all attitude.',
    price: 7.5,
    tags: ['vegan'],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'margherita',
    category: 'pizze-classiche',
    name: 'Margherita',
    description: 'Tomato, fior di latte, fresh basil, a thread of olive oil.',
    price: 8.5,
    tags: ['vegetarian'],
    sizes: PIZZA_SIZES,
    popular: true,
  },
  {
    id: 'diavola',
    category: 'pizze-classiche',
    name: 'Diavola',
    description: 'Spicy salame, tomato, fior di latte, chilli honey.',
    price: 10.5,
    tags: ['spicy'],
    sizes: PIZZA_SIZES,
    popular: true,
  },
  {
    id: 'quattro-formaggi',
    category: 'pizze-classiche',
    name: 'Quattro Formaggi',
    description: 'Fior di latte, gorgonzola, pecorino, smoked scamorza.',
    price: 11,
    tags: ['vegetarian'],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'capricciosa',
    category: 'pizze-classiche',
    name: 'Capricciosa',
    description: 'Cooked ham, artichoke, mushrooms, olives, egg, fior di latte.',
    price: 11.5,
    tags: [],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'sultra',
    category: 'pizze-speciali',
    name: "La Sultra",
    description: "The house pizza: pistachio cream, mortadella, burrata, crushed pistachios.",
    price: 14,
    tags: [],
    sizes: PIZZA_SIZES,
    popular: true,
  },
  {
    id: 'tartufo',
    category: 'pizze-speciali',
    name: 'Tartufo e Funghi',
    description: 'Truffle cream, porcini mushrooms, fior di latte, thyme.',
    price: 13.5,
    tags: ['vegetarian'],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'nduja',
    category: 'pizze-speciali',
    name: "N'duja Calabrese",
    description: 'Spicy n’duja, red onion, provola, oregano.',
    price: 12.5,
    tags: ['spicy'],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'ortolana',
    category: 'pizze-speciali',
    name: 'Ortolana',
    description: 'Grilled courgette, aubergine, peppers, cherry tomato, basil pesto.',
    price: 12,
    tags: ['vegetarian', 'vegan-option'],
    sizes: PIZZA_SIZES,
  },
  {
    id: 'focaccia',
    category: 'antipasti',
    name: 'Focaccia al Rosmarino',
    description: 'Wood-oven focaccia, rosemary, Maldon salt, olive oil.',
    price: 5,
    tags: ['vegetarian'],
  },
  {
    id: 'arancini',
    category: 'antipasti',
    name: 'Arancini (3 pcs)',
    description: 'Saffron rice, mozzarella heart, tomato dip.',
    price: 6.5,
    tags: ['vegetarian'],
  },
  {
    id: 'burrata',
    category: 'antipasti',
    name: 'Burrata Pugliese',
    description: 'Creamy burrata, datterini tomatoes, basil, focaccia soldiers.',
    price: 8.5,
    tags: ['vegetarian'],
  },
  {
    id: 'tiramisu',
    category: 'dolci',
    name: 'Tiramisù della Casa',
    description: 'Mascarpone, espresso-soaked savoiardi, cocoa.',
    price: 6,
    tags: ['vegetarian'],
  },
  {
    id: 'pistacchio',
    category: 'dolci',
    name: 'Pistachio Cannolo',
    description: 'Crisp shell, pistachio ricotta cream, orange zest.',
    price: 5.5,
    tags: ['vegetarian'],
  },
  {
    id: 'chinotto',
    category: 'bevande',
    name: 'Chinotto 33 cl',
    description: 'Bittersweet Italian citrus soda.',
    price: 3.5,
    tags: [],
  },
  {
    id: 'acqua',
    category: 'bevande',
    name: 'Acqua Frizzante 75 cl',
    description: 'Sparkling mineral water.',
    price: 2.5,
    tags: [],
  },
  {
    id: 'birra',
    category: 'bevande',
    name: 'Birra Artigianale 33 cl',
    description: 'Pale ale brewed in Puglia, citrus hops.',
    price: 5.5,
    tags: [],
  },
  {
    id: 'espresso',
    category: 'bevande',
    name: 'Espresso',
    description: 'Single-origin dark roast.',
    price: 1.5,
    tags: [],
  },
];

export const MENU_INDEX = Object.fromEntries(MENU.map((item) => [item.id, item]));
