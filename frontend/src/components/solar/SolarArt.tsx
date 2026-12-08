// Иллюстрация hero раздела TEC Solar: два стола солнечных модулей, солнце, инвертор и накопитель.
// Нарисована в стиле иконок сайта: линии #414141, жёлтый акцент #FFCC33, светлые заливки палитры.

type Pt = readonly [number, number];

const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const pts = (...p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Модуль-параллелограмм: начало o, ребро вдоль ряда u (cols ячеек), ребро по скату v (rows ячеек). */
function panel(o: Pt, u: Pt, v: Pt, cols: number, rows: number) {
  const frame = pts(o, add(o, u), add(add(o, u), v), add(o, v));
  const gap = 0.07;
  const cells: string[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const at = (a: number, b: number) => add(add(o, u, (i + a) / cols), v, (j + b) / rows);
      cells.push(pts(at(gap, gap), at(1 - gap, gap), at(1 - gap, 1 - gap), at(gap, 1 - gap)));
    }
  }
  /** блик по диагонали */
  const glare = pts(add(add(o, u, 0.18), v, 0), add(add(o, u, 0.3), v, 0), add(add(o, u, 0.12), v, 1), add(add(o, u, 0), v, 1));
  return { frame, cells, glare, at: (a: number, b: number) => add(add(o, u, a), v, b) };
}

const BACK = panel([262, 176], [228, -46], [30, 86], 5, 3);
const FRONT = panel([62, 246], [312, -62], [42, 116], 6, 3);
const GROUND = 418;

const RAYS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return { x1: 474 + Math.cos(a) * 54, y1: 78 + Math.sin(a) * 54, x2: 474 + Math.cos(a) * 68, y2: 78 + Math.sin(a) * 68 };
});

function Panel({ p, legs }: { p: ReturnType<typeof panel>; legs: { at: [number, number]; to: number }[] }) {
  return (
    <g>
      {legs.map(({ at, to }, i) => {
        const [x, y] = p.at(at[0], at[1]);
        return <line key={i} x1={x} y1={y} x2={x} y2={to} stroke="#414141" strokeWidth={3} strokeLinecap="round" />;
      })}
      <polygon points={p.frame} fill="#D9DDE3" stroke="#414141" strokeWidth={2} strokeLinejoin="round" />
      {p.cells.map((c, i) => (
        <polygon key={i} points={c} fill="#414141" />
      ))}
      <polygon points={p.glare} fill="#FFFFFF" opacity={0.14} />
    </g>
  );
}

export function SolarArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 572 460" fill="none" className={className} role="img" aria-label="Солнечная электростанция с инвертором и накопителем энергии">
      <circle cx={440} cy={142} r={128} fill="#FEECBB" opacity={0.55} />
      {RAYS.map((r, i) => (
        <line key={i} {...r} stroke="#FFCC33" strokeWidth={6} strokeLinecap="round" />
      ))}
      <circle cx={474} cy={78} r={40} fill="#FFCC33" />

      <line x1={24} y1={GROUND} x2={548} y2={GROUND} stroke="#D9DDE4" strokeWidth={2} strokeLinecap="round" />
      <line x1={70} y1={GROUND + 14} x2={300} y2={GROUND + 14} stroke="#D9DDE4" strokeWidth={2} strokeLinecap="round" />

      <Panel
        p={BACK}
        legs={[
          { at: [0.12, 0], to: 330 },
          { at: [0.66, 0], to: GROUND - 26 },
          { at: [0.66, 1], to: GROUND - 26 },
        ]}
      />
      <Panel
        p={FRONT}
        legs={[
          { at: [0.14, 0], to: GROUND - 18 },
          { at: [0.86, 0], to: GROUND - 18 },
          { at: [0.14, 1], to: GROUND },
          { at: [0.86, 1], to: GROUND },
        ]}
      />

      {/* кабель от модулей к инвертору и накопителю */}
      <path d="M392 352 C418 352 420 372 446 372" stroke="#414141" strokeWidth={2.5} strokeLinecap="round" />
      <path d="M506 392 L518 392" stroke="#414141" strokeWidth={2.5} strokeLinecap="round" />

      {/* инвертор */}
      <rect x={446} y={318} width={60} height={100} rx={8} fill="#FFFFFF" stroke="#414141" strokeWidth={2} />
      <rect x={456} y={330} width={40} height={18} rx={3} fill="#FFCC33" />
      <circle cx={462} cy={362} r={3} fill="#414141" />
      <circle cx={472} cy={362} r={3} fill="#414141" />
      <line x1={458} y1={402} x2={494} y2={402} stroke="#D9DDE4" strokeWidth={2} strokeLinecap="round" />

      {/* накопитель */}
      <rect x={518} y={352} width={38} height={66} rx={6} fill="#FFFFFF" stroke="#414141" strokeWidth={2} />
      <rect x={529} y={346} width={16} height={6} rx={2} fill="#414141" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={525} y={396 - i * 14} width={24} height={9} rx={2} fill="#FFCC33" />
      ))}
    </svg>
  );
}
