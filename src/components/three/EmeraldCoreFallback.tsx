export function EmeraldCoreFallback() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center select-none"
      role="img"
      aria-label="The Emerald Core — geometric neural energy sculpture"
    >
      <div className="absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(54,214,122,0.22)_0%,rgba(8,116,67,0.08)_50%,transparent_72%)] blur-xl" />
      <svg
        viewBox="0 0 360 360"
        className="h-[320px] w-[320px] sm:h-[380px] sm:w-[380px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="coreGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D8FFC9" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#36D67A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#087443" stopOpacity="0.15" />
          </radialGradient>
        </defs>

        {/* Outer Orbital Rings */}
        <circle
          cx="180"
          cy="180"
          r="142"
          stroke="#25432D"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="128"
          ry="52"
          transform="rotate(-24 180 180)"
          stroke="#D4AF64"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <ellipse
          cx="180"
          cy="180"
          rx="128"
          ry="52"
          transform="rotate(32 180 180)"
          stroke="#A3FF85"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />

        {/* Runic Hexagon */}
        <polygon
          points="180,58 286,119 286,241 180,302 74,241 74,119"
          stroke="#36D67A"
          strokeOpacity="0.42"
          strokeWidth="1.2"
        />

        {/* Central Faceted Emerald Crystal */}
        <polygon
          points="180,104 234,152 214,232 146,232 126,152"
          fill="url(#coreGrad)"
          stroke="#A3FF85"
          strokeWidth="1.5"
        />
        <polygon
          points="180,104 214,168 180,232 146,168"
          fill="#D8FFC9"
          fillOpacity="0.16"
          stroke="#D8FFC9"
          strokeOpacity="0.65"
          strokeWidth="1"
        />

        {/* Neural Nodes */}
        {[
          [94, 118],
          [266, 118],
          [286, 198],
          [180, 302],
          [74, 212],
          [180, 58],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <line
              x1="180"
              y1="180"
              x2={cx}
              y2={cy}
              stroke="#36D67A"
              strokeOpacity="0.25"
              strokeWidth="1"
            />
            <circle
              cx={cx}
              cy={cy}
              r="4"
              fill={idx % 2 === 0 ? '#A3FF85' : '#D4AF64'}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
