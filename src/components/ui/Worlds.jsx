import { useEffect, useRef } from "react";
import { MOTION } from "../../lib/motion";
import { readTheme } from "../../lib/theme";

/* The scene behind the hero. Every theme has its own, shown by CSS; all of them move with transforms only. */
export function HeroWorld() {
  return (
    <div className="world" aria-hidden="true">
      <div className="w-orbit"><i /><i /><i /></div>
      <div className="w-sun" />
      <div className="w-grid"><i /></div>
      <div className="w-scan"><i /></div>
      <div className="w-blobs"><i /><i /><i /><i /></div>
      <div className="w-deco"><i /><i /></div>
      <div className="w-prism"><i /><i /></div>
      <div className="w-rays"><i /><i /><i /><i /></div>
      <div className="w-moon"><i /></div>
      <div className="w-glass"><i /><i /><i /><b /><b /></div>
    </div>
  );
}

const GLYPHS = "01{}<>;=/JAVASPRINGREACT";
const rand = (a, b) => a + Math.random() * (b - a);

// Each kind: how many pieces, how one starts, how it moves and how it is drawn.
const kinds = {
  cobalt: {
    count: 60,
    make: (w, h) => ({ a: rand(0, 6.28), d: rand(20, Math.hypot(w, h) / 2), v: rand(0.5, 1.6) }),
    draw(c, p, dt, w, h, col) {
      p.d += p.v * p.d * 0.9 * dt;
      if (p.d > Math.hypot(w, h) / 2) p.d = rand(20, 120);
      const x = Math.cos(p.a), y = Math.sin(p.a), len = p.d * 0.07;
      c.strokeStyle = col[2];
      c.globalAlpha = Math.min(0.6, p.d / 700);
      c.beginPath();
      c.moveTo(w / 2 + x * p.d, h / 2 + y * p.d);
      c.lineTo(w / 2 + x * (p.d + len), h / 2 + y * (p.d + len));
      c.stroke();
    },
  },
  synthwave: {
    count: 22,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), s: rand(6, 18), a: rand(0, 6.28), v: rand(10, 30), k: Math.random() < 0.5 ? 0 : 1 }),
    draw(c, p, dt, w, h, col) {
      p.y -= p.v * dt;
      p.a += dt;
      if (p.y < -30) p.y = h + 30;
      c.strokeStyle = col[p.k];
      c.globalAlpha = 0.55;
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = p.a + (i % 3) * 2.094;
        c.lineTo(p.x + Math.cos(a) * p.s, p.y + Math.sin(a) * p.s);
      }
      c.stroke();
    },
  },
  matrix: {
    count: 42,
    make: (w, h, i, n) => ({ x: ((i + 0.5) / n) * w, y: rand(-h, h), v: rand(70, 190), text: Array.from({ length: 12 }, () => GLYPHS[(Math.random() * GLYPHS.length) | 0]) }),
    draw(c, p, dt, w, h, col) {
      p.y += p.v * dt;
      if (p.y - 200 > h) p.y = rand(-200, 0);
      if (Math.random() < 0.08) p.text[(Math.random() * 12) | 0] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
      c.fillStyle = col[0];
      p.text.forEach((ch, i) => {
        c.globalAlpha = 0.42 * (1 - i / 12);
        c.fillText(ch, p.x, p.y - i * 16);
      });
    },
  },
  lava: {
    count: 60,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(1, 3.5), v: rand(25, 90), a: rand(0, 6.28), k: Math.random() < 0.7 ? 0 : 1 }),
    draw(c, p, dt, w, h, col) {
      p.y -= p.v * dt;
      p.a += dt * 2;
      p.x += Math.sin(p.a) * 14 * dt;
      if (p.y < -10) Object.assign(p, { y: h + 10, x: rand(0, w) });
      c.fillStyle = col[p.k];
      c.globalAlpha = 0.25 + 0.55 * (p.y / h);
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.29);
      c.fill();
    },
  },
  candy: {
    count: 26,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(6, 24), v: rand(18, 55), a: rand(0, 6.28), k: (Math.random() * 2) | 0 }),
    draw(c, p, dt, w, h, col) {
      p.y -= p.v * dt;
      p.a += dt;
      p.x += Math.sin(p.a) * 12 * dt;
      if (p.y < -30) Object.assign(p, { y: h + 30, x: rand(0, w) });
      c.strokeStyle = col[p.k];
      c.globalAlpha = 0.55;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.29);
      c.stroke();
      c.beginPath();
      c.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.25, 3.3, 4.6);
      c.stroke();
    },
  },
};

Object.assign(kinds, {
  gold: {
    count: 55,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(2, 7), v: rand(4, 18), a: rand(0, 6.28) }),
    draw(c, p, dt, w, h, col) {
      p.y += p.v * dt;
      p.a += dt * 2.2;
      if (p.y > h + 10) Object.assign(p, { y: -10, x: rand(0, w) });
      const s = p.r * Math.abs(Math.sin(p.a));
      c.fillStyle = col[0];
      c.globalAlpha = 0.8;
      c.beginPath();
      // a four-point glint
      c.moveTo(p.x, p.y - s * 1.8);
      c.quadraticCurveTo(p.x, p.y, p.x + s * 1.8, p.y);
      c.quadraticCurveTo(p.x, p.y, p.x, p.y + s * 1.8);
      c.quadraticCurveTo(p.x, p.y, p.x - s * 1.8, p.y);
      c.quadraticCurveTo(p.x, p.y, p.x, p.y - s * 1.8);
      c.fill();
    },
  },
  holo: {
    count: 20,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(10, 34), v: rand(8, 26), a: rand(0, 6.28), hue: rand(0, 360) }),
    draw(c, p, dt, w, h) {
      p.y -= p.v * dt;
      p.a += dt * 0.6;
      p.hue = (p.hue + dt * 60) % 360;
      if (p.y < -40) Object.assign(p, { y: h + 40, x: rand(0, w) });
      c.strokeStyle = `hsl(${p.hue},95%,62%)`;
      c.globalAlpha = 0.5;
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(p.x + Math.cos(p.a + i * 1.047) * p.r, p.y + Math.sin(p.a + i * 1.047) * p.r * 0.85);
      c.stroke();
    },
  },
  ocean: {
    count: 34,
    make: (w, h, i) => ({ jelly: i < 6, x: rand(0, w), y: rand(0, h), r: i < 6 ? rand(16, 30) : rand(2, 5), v: rand(14, 40), a: rand(0, 6.28) }),
    draw(c, p, dt, w, h, col) {
      p.a += dt * 2;
      p.y -= p.v * dt * (p.jelly ? 0.6 + Math.max(0, Math.sin(p.a)) : 1);
      if (p.y < -80) Object.assign(p, { y: h + 60, x: rand(0, w) });
      c.strokeStyle = col[p.jelly ? 0 : 2];
      c.globalAlpha = p.jelly ? 0.42 : 0.3;
      c.beginPath();
      if (!p.jelly) c.arc(p.x, p.y, p.r, 0, 6.29);
      else {
        const wide = p.r * (1 + Math.sin(p.a) * 0.14);
        c.ellipse(p.x, p.y, wide, p.r * 0.8, 0, Math.PI, 0);
        c.quadraticCurveTo(p.x, p.y - p.r * 0.25, p.x - wide, p.y);
        for (let t = -2; t <= 2; t++) {
          const x = p.x + (t * wide) / 2.6;
          c.moveTo(x, p.y);
          c.bezierCurveTo(x + Math.sin(p.a + t) * 9, p.y + p.r * 0.7, x - Math.sin(p.a + t) * 9, p.y + p.r * 1.3, x + Math.sin(p.a + t) * 5, p.y + p.r * 2);
        }
      }
      c.stroke();
    },
  },
  glass: {
    count: 16,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(14, 42), v: rand(8, 24), a: rand(0, 6.28) }),
    draw(c, p, dt, w, h, col) {
      p.y -= p.v * dt;
      p.a += dt * 0.35;
      if (p.y < -60) Object.assign(p, { y: h + 60, x: rand(0, w) });
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.a);
      c.beginPath();
      c.roundRect(-p.r / 2, -p.r / 2, p.r, p.r, p.r * 0.28);
      c.fillStyle = c.strokeStyle = col[2];
      c.globalAlpha = 0.07;
      c.fill();
      c.globalAlpha = 0.32;
      c.stroke();
      c.restore();
    },
  },
  sakura: {
    count: 34,
    make: (w, h) => ({ x: rand(0, w), y: rand(0, h), r: rand(5, 11), v: rand(24, 60), a: rand(0, 6.28) }),
    draw(c, p, dt, w, h, col) {
      p.a += dt * 1.6;
      p.y += p.v * dt;
      p.x += (Math.sin(p.a) * 30 - 14) * dt;
      if (p.y > h + 20) Object.assign(p, { y: -20, x: rand(0, w + 120) });
      c.fillStyle = col[0];
      c.globalAlpha = 0.65;
      c.beginPath();
      c.ellipse(p.x, p.y, p.r, p.r * (0.25 + 0.35 * Math.abs(Math.cos(p.a))), p.a, 0, 6.29);
      c.fill();
    },
  },
});

/* One canvas over the whole page for the theme's weather: warp stars, neon triangles,
   code rain, embers or bubbles. Drawn at half size, 30 times a second. */
export function Weather() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const canvas = ref.current;
    const c = canvas.getContext("2d");
    let kind;
    let colours = [];
    let bits = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;

    const setup = () => {
      const { theme, mode } = readTheme();
      kind = kinds[theme] || kinds.cobalt;
      const style = getComputedStyle(document.documentElement);
      const get = (n) => style.getPropertyValue(n).trim();
      // bright accents vanish on a light page, so fall back to the text colour there
      colours = mode === "light" ? [get("--cobalt"), get("--cobalt"), get("--paper")] : [get("--coral"), get("--lilac"), get("--paper")];
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.ceil(w / 2);
      canvas.height = Math.ceil(h / 2);
      c.setTransform(0.5, 0, 0, 0.5, 0, 0);
      c.font = "600 15px ui-monospace, Consolas, monospace";
      c.lineWidth = 2;
      const count = Math.round(kind.count * (w < 700 ? 0.5 : 1));
      bits = Array.from({ length: count }, (_, i) => kind.make(w, h, i, count));
    };
    const draw = (ms) => {
      raf = requestAnimationFrame(draw);
      if (ms - last < 30 || document.documentElement.classList.contains("fx-running")) return;
      const dt = Math.min((ms - last) / 1000, 0.05);
      last = ms;
      c.clearRect(0, 0, w, h);
      for (const p of bits) kind.draw(c, p, dt, w, h, colours);
    };

    setup();
    raf = requestAnimationFrame(draw);
    window.addEventListener("themechange", setup);
    window.addEventListener("resize", setup);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("themechange", setup);
      window.removeEventListener("resize", setup);
    };
  }, []);

  return <canvas ref={ref} className="weather" aria-hidden="true" />;
}
