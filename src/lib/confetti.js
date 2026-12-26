import { gsap, MOTION } from "./motion";

/* A short burst of paper from an element. The pieces remove themselves. */
export function confetti(from) {
  if (!from || !window.matchMedia(MOTION).matches) return;
  const r = from.getBoundingClientRect();
  const colours = ["var(--coral)", "var(--lilac)", "var(--cobalt)", "var(--paper)"];
  for (let i = 0; i < 48; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top}px;background:${colours[i % colours.length]}`;
    document.body.append(bit);
    const x = gsap.utils.random(-220, 220);
    const y = gsap.utils.random(-260, -80);
    gsap
      .timeline({ onComplete: () => bit.remove() })
      .to(bit, { x, y, rotation: gsap.utils.random(-360, 360), duration: 0.6, ease: "power3.out" })
      .to(bit, { x: x * 1.2, y: y + 320, rotation: "+=240", opacity: 0, duration: 1.1, ease: "power1.in" });
  }
}
