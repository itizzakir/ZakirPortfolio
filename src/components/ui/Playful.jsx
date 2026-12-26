/* Effects in the style of React Bits: click sparks, a splash cursor trail and decrypting headings. */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MOTION } from "../../lib/motion";

const TAU = Math.PI * 2;

export function Playful() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    const fine = window.matchMedia("(pointer: fine)").matches;
    const bits = [];
    let raf = 0;
    let last = 0;
    let prev = null;
    let hue = 0;

    const resize = () => {
      canvas.width = Math.ceil(window.innerWidth / 2);
      canvas.height = Math.ceil(window.innerHeight / 2);
    };
    const color = () => {
      const style = getComputedStyle(document.documentElement);
      return style.getPropertyValue(["--cobalt", "--coral", "--lilac"][Math.floor(hue / 14) % 3]).trim();
    };

    // the loop only runs while something is on screen
    const draw = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      g.setTransform(0.5, 0, 0, 0.5, 0, 0);
      g.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = bits.length - 1; i >= 0; i -= 1) {
        const b = bits[i];
        b.life -= dt * b.fade;
        if (b.life <= 0) {
          bits.splice(i, 1);
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.spark) {
          g.globalAlpha = b.life;
          g.strokeStyle = b.color;
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(b.x, b.y);
          g.lineTo(b.x - b.vx * 0.07 * b.life, b.y - b.vy * 0.07 * b.life);
          g.stroke();
        } else {
          g.globalAlpha = b.life * 0.45;
          g.fillStyle = b.color;
          g.beginPath();
          g.arc(b.x, b.y, b.size * (1.6 - b.life), 0, TAU);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      raf = bits.length ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };

    const down = (e) => {
      const c = color();
      hue += 14;
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * TAU;
        bits.push({ spark: true, x: e.clientX, y: e.clientY, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, life: 1, fade: 2.2, color: c });
      }
      wake();
    };
    const move = (e) => {
      if (!fine || document.documentElement.classList.contains("fx-running")) return;
      if (prev && bits.length < 160) {
        const dx = e.clientX - prev[0];
        const dy = e.clientY - prev[1];
        const steps = Math.min(5, Math.ceil(Math.hypot(dx, dy) / 14));
        hue += 1;
        const c = color();
        for (let i = 0; i < steps; i += 1) {
          bits.push({ x: prev[0] + (dx * i) / steps, y: prev[1] + (dy * i) / steps, vx: dx * 1.5 + (Math.random() - 0.5) * 50, vy: dy * 1.5 + (Math.random() - 0.5) * 50, size: 16 + Math.random() * 28, life: 1, fade: 1.3, color: c });
        }
        wake();
      }
      prev = [e.clientX, e.clientY];
    };

    // headings decrypt into place the first time they scroll into view
    const timer = setTimeout(() => {
      document.querySelectorAll("main h2:not(.contact h2)").forEach((h) => {
        const text = h.textContent;
        ScrollTrigger.create({
          trigger: h,
          start: "top 85%",
          once: true,
          onEnter: () => gsap.to(h, { duration: 1.4, ease: "none", scrambleText: { text, chars: "01<>{}/#$%&", speed: 0.5 } }),
        });
      });
    }, 600);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="playful" aria-hidden="true" />;
}
