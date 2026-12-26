import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);
gsap.defaults({ ease: "expo.out", duration: 1.2 });

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

let lenis = null;
export const setLenis = (instance) => {
  lenis = instance;
};

export const pauseScroll = (paused) => (paused ? lenis?.stop() : lenis?.start());

export function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
}

export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo(0, y);
}

export function scramble(el) {
  if (!window.matchMedia(MOTION).matches) return;
  el.dataset.text ??= el.textContent;
  gsap.to(el, { duration: 0.7, ease: "none", scrambleText: { text: el.dataset.text, chars: "{}<>/;=01", speed: 0.6 } });
}

export { gsap, useGSAP, ScrollTrigger, SplitText };
