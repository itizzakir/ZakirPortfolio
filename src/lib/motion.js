import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
gsap.defaults({ ease: "expo.out", duration: 1.2 });

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

let lenis = null;
export const setLenis = (instance) => {
  lenis = instance;
};

export function scrollToId(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView();
}

export { gsap, useGSAP, ScrollTrigger, SplitText };
