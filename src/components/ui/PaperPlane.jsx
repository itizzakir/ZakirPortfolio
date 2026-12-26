import { useEffect, useRef } from "react";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { gsap, MOTION } from "../../lib/motion";

gsap.registerPlugin(MotionPathPlugin);

// Waypoints as fractions of the screen: it swings from edge to edge so it rarely crosses text.
const route = [[0.93, 0.16], [0.05, 0.3], [0.95, 0.46], [0.04, 0.6], [0.95, 0.74], [0.6, 0.9]];

/* A paper plane that flies along a curve as the page scrolls. */
export function PaperPlane() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const mm = gsap.matchMedia();
    let timer = 0;
    const build = () => {
      mm.revert();
      mm.add(MOTION, () => {
        const path = route.map(([x, y]) => ({ x: x * document.documentElement.clientWidth - 15, y: y * window.innerHeight - 15 }));
        gsap.set(el, { ...path[0], autoAlpha: 0 });
        gsap.to(el, {
          motionPath: { path, curviness: 1.4, autoRotate: true },
          ease: "none",
          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: 1,
            onUpdate: (self) => gsap.set(el, { autoAlpha: self.scroll() > 200 ? 0.9 : 0 }),
          },
        });
      });
    };
    const resize = () => {
      clearTimeout(timer);
      timer = setTimeout(build, 250);
    };
    build();
    window.addEventListener("resize", resize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", resize);
      mm.revert();
    };
  }, []);

  return (
    <svg ref={ref} className="paper-plane" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M31 16 2 3l6 13-6 13z" fill="var(--coral)" />
      <path d="M31 16H8l-6 13z" fill="var(--lilac)" />
    </svg>
  );
}
