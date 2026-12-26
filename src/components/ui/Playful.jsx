/* Effects in the style of React Bits: click sparks, a splash cursor trail and wavy headings. */
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, MOTION, SplitText } from "../../lib/motion";

const TAU = Math.PI * 2;

export function Playful() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    const fine = window.matchMedia("(pointer: fine)").matches;
    const bits = [];
    const dots = new Map();
    // one soft dot per colour, drawn once and reused
    const dot = (c) => {
      if (!dots.has(c)) {
        const d = document.createElement("canvas");
        d.width = d.height = 64;
        const x = d.getContext("2d");
        const grad = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, c);
        grad.addColorStop(1, `${c}00`);
        x.fillStyle = grad;
        x.fillRect(0, 0, 64, 64);
        dots.set(c, d);
      }
      return dots.get(c);
    };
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
          const r = b.size * (2.2 - b.life);
          g.globalAlpha = b.life * 0.5;
          g.drawImage(dot(b.color), b.x - r, b.y - r, r * 2, r * 2);
        }
      }
      g.globalAlpha = 1;
      raf = bits.length ? requestAnimationFrame(draw) : 0;
      if (!raf) canvas.style.display = "none";
    };
    const wake = () => {
      if (!raf) {
        canvas.style.display = "";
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
    // heading letters ride a wave: once on arrival, then under the pointer
    const undo = [];
    const timer = setTimeout(() => {
      document.querySelectorAll("main h2:not(.contact h2)").forEach((h) => {
        const split = SplitText.create(h, { type: "words,chars" });
        const lift = split.chars.map((c) => gsap.quickTo(c, "y", { duration: 0.45, ease: "power3" }));
        const st = ScrollTrigger.create({
          trigger: h,
          start: "top 85%",
          once: true,
          onEnter: () => gsap.to(split.chars, { keyframes: { y: [0, -18, 0] }, duration: 0.7, stagger: 0.03, ease: "sine.inOut" }),
        });
        let centres = [];
        const enter = () => {
          centres = split.chars.map((c) => {
            const r = c.getBoundingClientRect();
            return [r.left + r.width / 2 - h.getBoundingClientRect().left, r.top + r.height / 2 - h.getBoundingClientRect().top];
          });
        };
        const ride = (e) => {
          if (e.pointerType !== "mouse" || !centres.length) return;
          const r = h.getBoundingClientRect();
          centres.forEach(([x, y], i) => {
            const d = Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y);
            lift[i](-22 * Math.exp(-(d * d) / 9000));
          });
        };
        const rest = () => lift.forEach((to) => to(0));
        h.addEventListener("pointerenter", enter);
        h.addEventListener("pointermove", ride);
        h.addEventListener("pointerleave", rest);
        undo.push(() => {
          st.kill();
          h.removeEventListener("pointerenter", enter);
          h.removeEventListener("pointermove", ride);
          h.removeEventListener("pointerleave", rest);
          split.revert();
        });
      });
    }, 600);

    // pause effects that are out of view
    const view = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("offscreen", !e.isIntersecting)));
    const watch = setTimeout(() => {
      document.querySelectorAll("main section").forEach((s) => view.observe(s));
    }, 600);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    return () => {
      clearTimeout(timer);
      undo.forEach((f) => f());
      clearTimeout(watch);
      view.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="playful" style={{ display: "none" }} aria-hidden="true" />;
}
