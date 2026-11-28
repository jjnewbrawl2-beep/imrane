const PEPPERONI = [
  [36, 30],
  [60, 25],
  [72, 45],
  [52, 50],
  [32, 55],
  [45, 70],
  [66, 66],
  [27, 41],
];

const BASIL = [
  [58, 38, -20],
  [40, 46, 35],
  [63, 55, 10],
  [48, 60, -35],
];

export default function PizzaArt() {
  return (
    <svg className="pizza-art" viewBox="0 0 100 100" role="img" aria-label="Illustration of a wood-fired pizza">
      <defs>
        <radialGradient id="sp-crust" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#f4cd86" />
          <stop offset="68%" stopColor="#e2ab52" />
          <stop offset="100%" stopColor="#b87a2d" />
        </radialGradient>
        <radialGradient id="sp-cheese" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#fdf0cd" />
          <stop offset="100%" stopColor="#ecd39a" />
        </radialGradient>
        <filter id="sp-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#5a2c12" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter="url(#sp-shadow)">
        <circle cx="50" cy="50" r="48" fill="url(#sp-crust)" />
        <circle cx="50" cy="50" r="38.5" fill="url(#sp-cheese)" />
        <circle cx="50" cy="50" r="38.5" fill="none" stroke="#d8b878" strokeWidth="0.8" />
        {PEPPERONI.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5.6" fill="#c2321f" opacity="0.94" />
        ))}
        {BASIL.map(([x, y, rotation]) => (
          <ellipse
            key={`${x}-${y}-b`}
            cx={x}
            cy={y}
            rx="5.4"
            ry="2.7"
            fill="#3f7a4b"
            opacity="0.9"
            transform={`rotate(${rotation} ${x} ${y})`}
          />
        ))}
        <circle cx="50" cy="50" r="48" fill="none" stroke="#8f5a1d" strokeWidth="1.4" opacity="0.35" />
      </g>
    </svg>
  );
}
