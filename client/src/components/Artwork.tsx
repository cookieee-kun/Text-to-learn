const stars = Array.from(
  { length: 80 },
  (_, i) => [(i * 137) % 615, (i * i * 37 + 21) % 204] as const,
);

export function NightSky() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 620 320"
      className="sky"
      preserveAspectRatio="xMaxYMid slice"
    >
      <defs>
        <linearGradient id="dusk" x2="0" y2="1">
          <stop stopColor="#103e42" />
          <stop offset="1" stopColor="#77ad91" />
        </linearGradient>
        <linearGradient id="fade">
          <stop stopColor="#103e42" />
          <stop offset=".42" stopColor="#103e42" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fill="url(#dusk)" d="M0 0h620v320H0z" />
      {stars.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 4 === 0 ? 1.5 : 0.8}
          fill="#ffefd0"
        />
      ))}
      <g fill="#fce4a3">
        {[
          [132, 72],
          [537, 114],
          [270, 46],
          [191, 158],
          [342, 88],
          [586, 34],
        ].map(([x, y], i) => (
          <path
            key={i}
            transform={`translate(${x} ${y})`}
            d="M0 -10 2 -2 8 0 2 2 0 10 -2 2 -8 0 -2 -2Z"
          />
        ))}
      </g>
      <circle cx="438" cy="104" r="80" fill="#ffedb1" opacity=".08" />
      <circle cx="438" cy="104" r="67" fill="#ffe5a2" />
      <path
        d="M369 114Q470 118 540 98L462 116Z M390 147 541 129 490 145Z"
        fill="#42796c"
        opacity=".55"
      />
      <path
        fill="#48887b"
        d="M0 227 170 166 260 216 391 161 447 182 620 104V320H0Z"
      />
      <path fill="#28625d" d="M0 230 203 184 378 244 620 146V320H0Z" />
      <path fill="#123f40" d="M0 208Q190 197 390 280L620 190V320H0Z" />
      {Array.from({ length: 36 }, (_, i) => {
        const x = i * 19;
        const h = 15 + ((i * 43) % 48) + (x > 500 ? (x - 500) * 0.95 : 0);
        return (
          <path
            key={i}
            fill="#092f32"
            transform={`translate(${x},${305 - Math.max(0, x - 420) * 0.32}) scale(${h / 100})`}
            d="M0 -100 -17 -51 -9 -54 -24 -25 -15 -29 -33 0H33L15 -29 24 -25 9 -54 17 -51Z"
          />
        );
      })}
      <path d="M0 274 Q198 234 341 279T620 210V320H0Z" fill="#092f32" />
      <g stroke="#09292c" strokeWidth="8" strokeLinecap="round">
        <path d="M266 185 203 284M266 185 325 284M266 185V289" />
        <g transform="rotate(-29 266 166)">
          <path fill="#d99552" d="M189 154H255V179H189Z" />
          <path fill="#ffce79" d="M227 147H357V186H227Z" />
          <path d="M274 149V182M342 147V182M185 150V182M166 166H188M167 159V174" />
          <path d="M234 156H337" stroke="#fff1bf" strokeWidth="4" />
        </g>
        <circle cx="266" cy="185" r="11" fill="#ecad64" />
      </g>
      <path fill="url(#fade)" d="M0 0h620v320H0z" />
    </svg>
  );
}

export function Cover({ id }: { id: string }) {
  if (id === "astronomy")
    return (
      <div className="cover relative overflow-hidden bg-[#103e42]">
        <NightSky />
      </div>
    );
  return (
    <svg
      className="cover"
      viewBox="0 0 320 154"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      {id === "python" ? (
        <>
          <rect width="320" height="154" fill="#bbd5fb" />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d={`M0 ${i * 14}H320M${i * 22} 0V154`}
              stroke="#91b8ed"
              opacity=".65"
            />
          ))}
          <g transform="rotate(-8 157 80)" stroke="#15335c" strokeWidth="3">
            <rect
              x="92"
              y="34"
              width="149"
              height="101"
              rx="9"
              fill="#234d96"
            />
            <rect
              x="84"
              y="26"
              width="149"
              height="101"
              rx="9"
              fill="#f6f9ff"
            />
            <path d="M85 48H232" />
            <path
              d="M137 72 117 86 137 100M179 72 199 86 179 100M166 63 151 109"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {[98, 110, 122].map((x) => (
              <circle key={x} cx={x} cy="37" r="2" />
            ))}
          </g>
          <path
            fill="#2459ad"
            d="m60 39 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z M256 87l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"
          />
        </>
      ) : id === "design" ? (
        <>
          <rect width="320" height="154" fill="#ffceb4" />
          <circle cx="127" cy="76" r="55" fill="#ed683e" />
          <path d="M140 128 210 19 241 128Z" fill="#632a39" />
          <path d="M140 128 181 65A55 55 0 0 1 140 130" fill="#ff9b56" />
          <g transform="translate(182 55)">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                rx="9"
                ry="35"
                fill="#ffefbc"
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>
          <g fill="none" stroke="#602738" strokeWidth="2">
            <path d="M48 118Q91 15 156 99T274 70" />
            <rect x="44" y="114" width="8" height="8" />
            <rect x="270" y="66" width="8" height="8" />
          </g>
        </>
      ) : (
        <>
          <rect width="320" height="154" fill="#e0d4fc" />
          {Array.from({ length: 6 }, (_, i) => (
            <path
              key={i}
              fill="none"
              stroke="#a08bd5"
              strokeWidth="1.5"
              d={`M-10 ${58 + i * 9}Q80 ${-20 + i * 9} 160 ${64 + i * 9} T340 ${55 + i * 9}`}
            />
          ))}
          <circle cx="160" cy="77" r="63" fill="#322249" />
          {[34, 40, 46, 52, 58].map((r) => (
            <circle
              key={r}
              r={r}
              cx="160"
              cy="77"
              fill="none"
              stroke="#72589c"
            />
          ))}
          <circle cx="160" cy="77" r="26" fill="#ffa966" />
          <circle cx="160" cy="77" r="5" fill="#322249" />
          <path
            d="M201 111 254 70V36"
            stroke="#312344"
            strokeWidth="6"
            fill="none"
          />
          <path d="M185 123 215 100" stroke="#fff6df" strokeWidth="13" />
        </>
      )}
    </svg>
  );
}
