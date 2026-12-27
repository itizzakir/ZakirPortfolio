/* Theme transitions: each effect is a moving polygon that reveals the new look,
   plus a painter that decorates its edge. Both read the same shape, so they stay in step. */
const POINTS = 96;
const FRAMES = 72;
const TAU = Math.PI * 2;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[(Math.random() * list.length) | 0];
const smooth = (p) => p * 0.4 + (0.6 * (1 - Math.cos(Math.PI * p))) / 2;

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

function line(g, pts, width, style, closed = true, dx = 0, dy = 0) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
  if (closed) g.closePath();
  g.lineWidth = width;
  g.strokeStyle = style;
  g.stroke();
}

/* A ring growing from the click; `shape` bends its outline. */
function ring({ x, y, w, h }, amp, shape) {
  const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  return (p) => {
    const base = smooth(p) * (far + amp * 2.4);
    const grow = Math.min(1, p * 5);
    return Array.from({ length: POINTS }, (_, i) => {
      const a = (i / POINTS) * TAU;
      const r = Math.max(0, base + (shape(a, p, i) - 1.2) * amp * grow);
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, a];
    });
  };
}

/* Particles shared by all effects. */
function step(g, bits, dt) {
  for (let i = bits.length - 1; i >= 0; i -= 1) {
    const b = bits[i];
    b.life -= dt * b.fade;
    if (b.life <= 0) {
      bits.splice(i, 1);
      continue;
    }
    b.vy += (b.gravity || 0) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    g.globalAlpha = Math.min(1, b.life * 1.4);
    b.draw(g, b);
  }
  g.globalAlpha = 1;
}

const glow = (img, stretch = 1) => (g, b) => {
  const s = b.size * (0.35 + b.life * 0.65);
  g.drawImage(img, b.x - s / 2, b.y - (s * stretch) / 2, s, s * stretch);
};

const onScreen = (pts, w, h) => pts.filter(([x, y]) => x > -20 && x < w + 20 && y > -20 && y < h + 60);

function spawn(bits, pts, count, make) {
  if (!pts.length || bits.length > 220) return;
  for (let i = 0; i < count; i += 1) bits.push({ life: 1, ...make(pick(pts)) });
}

const EFFECTS = {
  /* dark / light */
  fire(box) {
    const flame = sprite("rgba(255,190,60,.9)", "rgba(255,60,0,0)");
    const core = sprite("rgba(255,250,210,1)", "rgba(255,140,0,0)");
    const tongue = glow(flame, 1.6);
    const ember = glow(core);
    return {
      duration: 2200,
      front: ring(box, 34, (a, p) => 0.6 + Math.sin(a * 7 + p * 9) * 0.5 + Math.sin(a * 13 - p * 15) * 0.3 + Math.sin(a * 23 + p * 21) * 0.2),
      paint(g, pts, p, bits) {
        line(g, pts, 26, "rgba(20,6,0,.55)");
        g.globalCompositeOperation = "lighter";
        line(g, pts, 22, "rgba(255,70,0,.35)");
        line(g, pts, 9, "rgba(255,140,0,.8)");
        line(g, pts, 3, "rgba(255,235,160,.95)");
        if (p < 0.92) {
          spawn(bits, onScreen(pts, box.w, box.h), 6, ([x, y, a]) => {
            const spark = Math.random() < 0.2;
            return { x, y, vx: Math.cos(a) * 30 + rand(-30, 30), vy: Math.sin(a) * 30 - rand(80, 190), size: spark ? rand(5, 10) : rand(30, 70), fade: spark ? 1.1 : rand(1.7, 2.8), draw: spark ? ember : tongue };
          });
        }
      },
    };
  },

  /* electric shockwave */
  cobalt(box) {
    const spark = glow(sprite("rgba(220,240,255,1)", "rgba(61,120,255,0)"));
    return {
      duration: 1500,
      front: ring(box, 26, (a, p, i) => 1 + (i % 2 ? 0.55 : -0.55) * (0.6 + 0.4 * Math.sin(a * 9 + p * 40))),
      paint(g, pts, p, bits) {
        g.globalCompositeOperation = "lighter";
        line(g, pts, 26, "rgba(61,93,255,.35)");
        line(g, pts, 8, "rgba(90,170,255,.9)");
        line(g, pts, 2, "#fff");
        const seen = onScreen(pts, box.w, box.h);
        for (let k = 0; k < 6 && seen.length && p < 0.92; k += 1) {
          let [x, y, a] = pick(seen);
          const bolt = [[x, y]];
          for (let s = 0; s < 4; s += 1) {
            x += Math.cos(a) * rand(10, 30) + rand(-22, 22);
            y += Math.sin(a) * rand(10, 30) + rand(-22, 22);
            bolt.push([x, y]);
          }
          line(g, bolt, 6, "rgba(80,130,255,.5)", false);
          line(g, bolt, 1.5, "#dff3ff", false);
        }
        if (p < 0.9) spawn(bits, seen, 3, ([x, y, a]) => ({ x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, size: rand(10, 24), fade: 2.4, draw: spark }));
      },
    };
  },

  /* neon glitch */
  synthwave(box) {
    const { w } = box;
    return {
      duration: 1600,
      front: ring(box, 40, (a, p, i) => 1.2 + Math.sin(Math.floor(i / 6) * 91.7 + Math.floor(p * 18) * 7.3) * 0.9),
      paint(g, pts, p) {
        g.globalCompositeOperation = "lighter";
        line(g, pts, 14, "rgba(255,30,160,.45)", true, -9);
        line(g, pts, 14, "rgba(30,230,255,.45)", true, 9);
        line(g, pts, 4, "#ff2fa8", true, -9);
        line(g, pts, 4, "#21e6ff", true, 9);
        line(g, pts, 1.5, "#fff");
        const seen = onScreen(pts, box.w, box.h);
        for (let k = 0; k < 7 && seen.length && p < 0.9; k += 1) {
          const [x, y] = pick(seen);
          g.fillStyle = k % 2 ? "rgba(255,47,168,.7)" : "rgba(33,230,255,.7)";
          g.fillRect(x - rand(0, w * 0.18), y, rand(30, w * 0.22), rand(2, 9));
        }
      },
    };
  },

  /* digital rain curtain */
  matrix({ w, h }) {
    const count = Math.min(POINTS / 2, Math.ceil(w / 22));
    const cw = w / count;
    const lag = Array.from({ length: count }, () => Math.random());
    const glyphs = "01アイウエオカキクケコサシスセソタチツテトﾅﾆﾇﾈﾉ<>{}";
    return {
      duration: 2000,
      front: (p) => {
        const edge = [];
        for (let i = count - 1; i >= 0; i -= 1) {
          const t = Math.min(1, Math.max(0, (p - lag[i] * 0.35) / 0.65));
          const y = smooth(t) * (h + 40) - (p < 1 ? 20 : 0);
          edge.push([(i + 1) * cw + 0.5, y], [i * cw - 0.5, y]);
        }
        return [[-2, -40], [w + 2, -40], ...edge];
      },
      paint(g, pts) {
        g.font = `700 ${Math.round(cw * 0.8)}px monospace`;
        g.textAlign = "center";
        for (let i = 2; i < pts.length; i += 2) {
          const x = (pts[i][0] + pts[i + 1][0]) / 2;
          const y = pts[i][1];
          if (y < 0 || y > h + 20) continue;
          g.fillStyle = "rgba(0,30,10,.75)";
          g.fillRect(x - cw / 2, y - cw * 7, cw, cw * 7);
          for (let k = 0; k < 9; k += 1) {
            g.fillStyle = k === 0 ? "#eafff0" : `rgba(57,255,136,${1 - k / 9})`;
            g.fillText(pick(glyphs), x, y - k * cw * 0.85);
          }
        }
      },
    };
  },

  /* molten drips from the top */
  lava({ w, h }) {
    const drips = Array.from({ length: 9 }, (_, i) => ({ x: ((i + rand(0.2, 0.8)) / 9) * w, len: rand(0.15, 0.45) * h, width: rand(22, 55) }));
    const drop = glow(sprite("rgba(255,210,90,1)", "rgba(217,48,15,0)"), 1.5);
    return {
      duration: 2200,
      front: (p) => {
        const base = smooth(p) * (h + 120) - 70;
        const swell = Math.sin(Math.PI * Math.min(1, p * 1.05));
        const edge = [];
        for (let i = POINTS - 3; i >= 0; i -= 1) {
          const x = (i / (POINTS - 3)) * (w + 40) - 20;
          let y = base + Math.sin(x / 90 + p * 7) * 18 + Math.sin(x / 37 - p * 11) * 8;
          drips.forEach((d) => {
            y += Math.exp(-(((x - d.x) / d.width) ** 4)) * d.len * swell;
          });
          edge.push([x, p >= 1 ? h + 80 : y]);
        }
        return [[-20, -80], [w + 20, -80], ...edge];
      },
      paint(g, pts, p, bits) {
        const edge = pts.slice(2);
        line(g, edge, 44, "rgba(60,8,0,.6)", false);
        line(g, edge, 28, "#d9300f", false);
        line(g, edge, 14, "#ff7a1a", false);
        line(g, edge, 4, "#ffd35c", false);
        g.globalCompositeOperation = "lighter";
        if (p < 0.85) spawn(bits, onScreen(edge, w, h), 2, ([x, y]) => ({ x, y, vx: rand(-20, 20), vy: rand(40, 140), gravity: 700, size: rand(12, 30), fade: 1.3, draw: drop }));
      },
    };
  },

  /* a ribbon of gold leaf */
  gold(box) {
    const dust = glow(sprite("rgba(255,245,200,1)", "rgba(240,190,70,0)"));
    return {
      duration: 1900,
      front: ring(box, 22, (a, p) => 1 + Math.sin(a * 5 + p * 6) * 0.5),
      paint(g, pts, p, bits) {
        line(g, pts, 30, "rgba(40,28,0,.55)");
        line(g, pts, 14, "#8a6a1f");
        line(g, pts, 7, "#f0c866");
        line(g, pts, 1.5, "#fff8e0");
        g.globalCompositeOperation = "lighter";
        if (p < 0.9) spawn(bits, onScreen(pts, box.w, box.h), 6, ([x, y]) => ({ x: x + rand(-30, 30), y: y + rand(-30, 30), vx: rand(-15, 15), vy: rand(-40, 10), size: rand(6, 26), fade: rand(0.9, 2), draw: dust }));
      },
    };
  },

  /* a spinning rainbow prism */
  holo(box) {
    return {
      duration: 1900,
      front: ring(box, 60, (a, p) => 1.2 + Math.cos((a + p * 2.5) * 6) * 0.7),
      paint(g, pts, p) {
        g.globalCompositeOperation = "lighter";
        for (let k = 0; k < 6; k += 1) {
          const off = (k - 2.5) * 7;
          line(g, pts, 6, `hsla(${(k * 60 + p * 420) % 360},100%,65%,.8)`, true, off, off * 0.6);
        }
        line(g, pts, 2, "#fff");
      },
    };
  },

  /* a tide rising from the floor */
  ocean({ w, h }) {
    const bubble = (g, b) => {
      g.beginPath();
      g.arc(b.x, b.y, b.size, 0, TAU);
      g.lineWidth = 2;
      g.strokeStyle = "#bff8ff";
      g.stroke();
    };
    return {
      duration: 2100,
      front: (p) => {
        const base = h + 60 - smooth(p) * (h + 130);
        const edge = [];
        for (let i = POINTS - 3; i >= 0; i -= 1) {
          const x = (i / (POINTS - 3)) * (w + 40) - 20;
          edge.push([x, p >= 1 ? -80 : base + Math.sin(x / 110 + p * 11) * 26 + Math.sin(x / 47 - p * 17) * 10]);
        }
        return [[-20, h + 80], [w + 20, h + 80], ...edge];
      },
      paint(g, pts, p, bits) {
        const edge = pts.slice(2);
        line(g, edge, 40, "rgba(0,95,143,.55)", false);
        line(g, edge, 16, "#0aa6b8", false);
        line(g, edge, 7, "#3cf2d0", false);
        line(g, edge, 2, "#fff", false);
        if (p < 0.9) spawn(bits, onScreen(edge, w, h), 3, ([x, y]) => ({ x, y: y + rand(10, 60), vx: rand(-15, 15), vy: rand(-90, -30), size: rand(2, 9), fade: 1.2, draw: bubble }));
      },
    };
  },

  /* a blossom opening */
  sakura(box) {
    const petal = (g, b) => {
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.life * 7 + b.size);
      g.fillStyle = b.color;
      g.beginPath();
      g.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, TAU);
      g.fill();
      g.restore();
    };
    return {
      duration: 2100,
      front: ring(box, 70, (a, p) => 0.4 + Math.abs(Math.sin((a + p) * 2.5)) * 1.5),
      paint(g, pts, p, bits) {
        line(g, pts, 20, "rgba(255,179,201,.55)");
        line(g, pts, 6, "#ffb3c9");
        line(g, pts, 1.5, "#fff");
        if (p < 0.9) spawn(bits, onScreen(pts, box.w, box.h), 5, ([x, y, a]) => ({ x, y, vx: Math.cos(a) * 60 + rand(-60, 20), vy: Math.sin(a) * 60 + rand(-20, 60), gravity: 90, size: rand(6, 14), fade: rand(0.8, 1.6), color: pick(["#ffb3c9", "#ff86ab", "#ffe3ec"]), draw: petal }));
      },
    };
  },

  /* a pane of glass sliding across */
  glass({ w, h }) {
    const slant = h * 0.45;
    return {
      duration: 1600,
      front: (p) => {
        const x = -slant - 20 + smooth(p) * (w + slant * 2 + 60);
        return [[-slant - 40, -20], [x + slant, -20], [x, h + 20], [-slant - 40, h + 20]];
      },
      paint(g, pts) {
        const edge = [pts[1], pts[2]];
        line(g, edge, 90, "rgba(255,255,255,.14)", false, -45);
        line(g, edge, 26, "rgba(255,255,255,.3)", false, -13);
        line(g, edge, 3, "#fff", false);
        line(g, edge, 2, "rgba(126,232,255,.9)", false, 8);
        line(g, edge, 2, "rgba(255,179,230,.9)", false, 14);
      },
    };
  },

  /* bubble pop with confetti */
  candy(box) {
    const colors = ["#ff77a8", "#ffe066", "#35d0ff", "#ffffff"];
    const bubble = (g, b) => {
      g.beginPath();
      g.arc(b.x, b.y, b.size * (1.3 - b.life * 0.5), 0, TAU);
      g.lineWidth = 3;
      g.strokeStyle = b.color;
      g.stroke();
    };
    const confetti = (g, b) => {
      g.fillStyle = b.color;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.life * 12);
      g.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
      g.restore();
    };
    return {
      duration: 1800,
      front: ring(box, 44, (a, p) => 0.5 + Math.abs(Math.sin(a * 11 + p * 5)) * 1.4),
      paint(g, pts, p, bits) {
        line(g, pts, 24, "rgba(255,119,168,.85)");
        line(g, pts, 12, "#ffe066");
        line(g, pts, 4, "#fff");
        if (p < 0.9) {
          spawn(bits, onScreen(pts, box.w, box.h), 5, ([x, y, a]) => {
            const round = Math.random() < 0.4;
            return { x, y, vx: Math.cos(a) * rand(40, 200), vy: Math.sin(a) * rand(40, 200) - 80, gravity: round ? -60 : 420, size: rand(7, 18), fade: rand(1.1, 2), color: pick(colors), draw: round ? bubble : confetti };
          });
        }
      },
    };
  },
};

export function playEffect(name, x, y, commit) {
  const root = document.documentElement;
  const box = { x, y, w: window.innerWidth, h: window.innerHeight };
  const fx = EFFECTS[name](box);
  const canvas = document.createElement("canvas");
  canvas.className = "fx-layer";
  canvas.setAttribute("aria-hidden", "true");
  // half resolution: the edges are soft and this keeps phones smooth
  canvas.width = Math.ceil(box.w / 2);
  canvas.height = Math.ceil(box.h / 2);
  const g = canvas.getContext("2d");
  const bits = [];
  let raf = 0;

  // while this class is set the background WebGL layers hold still (see Aurora, Particles)
  root.classList.add("fx-running");
  const transition = document.startViewTransition(() => {
    commit();
    document.body.appendChild(canvas);
  });

  transition.ready.then(() => {
    const frames = Array.from({ length: FRAMES + 1 }, (_, f) => ({
      clipPath: `polygon(${fx.front(f / FRAMES).map(([px, py]) => `${px.toFixed(1)}px ${py.toFixed(1)}px`).join(",")})`,
    }));
    const reveal = root.animate(frames, { duration: fx.duration, fill: "both", pseudoElement: "::view-transition-new(root)" });
    let last = performance.now();
    const draw = (now) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const p = Math.min(1, (reveal.currentTime || 0) / fx.duration);
      g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, box.w, box.h);
      g.lineJoin = "round";
      fx.paint(g, fx.front(p), p, bits);
      step(g, bits, dt);
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  }).catch(() => {});

  transition.finished.finally(() => {
    cancelAnimationFrame(raf);
    canvas.remove();
    root.classList.remove("fx-running");
  });
}
