/* Effects in the style of Aceternity UI, rebuilt in plain CSS and SVG (no Tailwind needed). */

export function Spotlight() {
  return (
    <div className="spotlight" aria-hidden="true">
      <i /><i />
    </div>
  );
}

const beams = Array.from({ length: 14 }, (_, i) => {
  const y = i * 46 - 160;
  return `M-100 ${y} C 260 ${y + 40}, 420 ${y + 360}, 760 ${y + 380} S 1220 ${y + 520}, 1540 ${y + 640}`;
});

export function Beams() {
  return (
    <svg className="beams" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {beams.map((d, i) => (
        <g key={d}>
          <path d={d} className="beam-track" />
          <path d={d} className={`beam beam-${i % 3}`} pathLength="1000" style={{ animationDuration: `${5 + ((i * 7) % 9)}s`, animationDelay: `${-((i * 13) % 11)}s` }} />
        </g>
      ))}
    </svg>
  );
}

export function Meteors() {
  return (
    <div className="meteors" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 61) % 120}%`, animationDuration: `${3 + ((i * 5) % 6)}s`, animationDelay: `${-((i * 17) % 13) / 2}s` }} />
      ))}
    </div>
  );
}

export function Lamp() {
  return (
    <div className="lamp" aria-hidden="true">
      <i className="lamp-left" />
      <i className="lamp-right" />
      <i className="lamp-glow" />
      <i className="lamp-line" />
    </div>
  );
}
