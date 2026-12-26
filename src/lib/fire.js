/* Burns the old mode away: a ragged flame front grows from the click and reveals the new one. */
const DURATION = 2200;
const POINTS = 160;
const FRAMES = 90;

function sprite(inner, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

function makeFront(x, y) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const amp = Math.min(46, Math.max(22, w * 0.03));
  // p is 0..1; the same function drives both the reveal mask and the flames
  return (p) => {
    const eased = p * 0.55 + (0.45 * (1 - Math.cos(Math.PI * p))) / 2;
    const base = eased * (far + amp * 2);
    const grow = Math.min(1, p * 6);
    return Array.from({ length: POINTS }, (_, i) => {
      const a = (i / POINTS) * Math.PI * 2;
      const wobble = Math.sin(a * 7 + p * 11) * 0.5 + Math.sin(a * 17 - p * 23) * 0.3 + Math.sin(a * 41 + p * 37) * 0.2;
      const r = Math.max(0, base + (wobble - 0.6) * amp * grow);
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, a];
    });
  };
}

export function burn(x, y, commit) {
  const root = document.documentElement;
  const front = makeFront(x, y);
  const canvas = document.createElement("canvas");
  canvas.className = "fire-layer";
  canvas.setAttribute("aria-hidden", "true");
  // half resolution: flames are soft anyway and this keeps phones smooth
  canvas.width = Math.ceil(window.innerWidth / 2);
  canvas.height = Math.ceil(window.innerHeight / 2);
  const g = canvas.getContext("2d");
  const flame = sprite("rgba(255,190,60,.9)", "rgba(255,60,0,0)");
  const core = sprite("rgba(255,250,210,1)", "rgba(255,140,0,0)");
  const bits = [];
  let raf = 0;

  root.classList.add("burning");
  const transition = document.startViewTransition(() => {
    commit();
    document.body.appendChild(canvas);
  });

  const stroke = (pts, width, style) => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.lineWidth = width;
    g.strokeStyle = style;
    g.stroke();
  };

  transition.ready.then(() => {
    const frames = Array.from({ length: FRAMES + 1 }, (_, f) => ({
      clipPath: `polygon(${front(f / FRAMES).map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(",")})`,
    }));
    const reveal = root.animate(frames, { duration: DURATION, fill: "both", pseudoElement: "::view-transition-new(root)" });
    let last = performance.now();

    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = Math.min(1, (reveal.currentTime || 0) / DURATION);
      const pts = front(p);
      g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      g.clearRect(0, 0, window.innerWidth, window.innerHeight);

      g.globalCompositeOperation = "source-over";
      g.lineJoin = "round";
      stroke(pts, 26, "rgba(20,6,0,.55)"); // scorched rim
      g.globalCompositeOperation = "lighter";
      stroke(pts, 22, "rgba(255,70,0,.35)");
      stroke(pts, 9, "rgba(255,140,0,.8)");
      stroke(pts, 3, "rgba(255,235,160,.95)");

      if (p < 0.94) {
        const visible = pts.filter(([px, py]) => px > -20 && px < window.innerWidth + 20 && py > -20 && py < window.innerHeight + 60);
        for (let i = 0; i < 14 && visible.length; i += 1) {
          const [px, py, a] = visible[(Math.random() * visible.length) | 0];
          const spark = Math.random() < 0.2;
          bits.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 30 + (Math.random() - 0.5) * (spark ? 160 : 40),
            vy: Math.sin(a) * 30 - (spark ? 180 : 90) - Math.random() * 80,
            size: spark ? 5 + Math.random() * 5 : 24 + Math.random() * 46,
            life: 1,
            fade: spark ? 1.1 : 1.8 + Math.random() * 1.4,
            spark,
          });
        }
      }
      for (let i = bits.length - 1; i >= 0; i -= 1) {
        const b = bits[i];
        b.life -= dt * b.fade;
        if (b.life <= 0) {
          bits.splice(i, 1);
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const s = b.size * (0.35 + b.life * 0.65);
        g.globalAlpha = Math.min(1, b.life * 1.4);
        // tongues are stretched upwards, sparks stay round
        g.drawImage(b.spark ? core : flame, b.x - s / 2, b.y - s * (b.spark ? 0.5 : 0.9), s, s * (b.spark ? 1 : 1.6));
      }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }).catch(() => {});

  transition.finished.finally(() => {
    cancelAnimationFrame(raf);
    canvas.remove();
    root.classList.remove("burning");
  });
}
