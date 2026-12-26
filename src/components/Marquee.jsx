import { useRef } from "react";
import { coursework } from "../constants/portfolio";
import { gsap, useGSAP, ScrollTrigger, MOTION } from "../lib/motion";

/* Drifts on its own; scrolling speeds it up and sets its direction. */
export function Marquee() {
  const ref = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const loops = gsap.utils.toArray(".marquee-track").map((track, i) =>
          gsap.fromTo(track, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 38, ease: "none", repeat: -1 })
            .totalProgress(0.5),
        );
        ScrollTrigger.create({
          trigger: ref.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(-5, 5, self.getVelocity() / 250) || self.direction;
            gsap.to(".marquee-track span", { skewX: gsap.utils.clamp(-18, 18, self.getVelocity() / -90), duration: 0.2, overwrite: true, onComplete: () => gsap.to(".marquee-track span", { skewX: 0, duration: 0.8 }) });
            loops.forEach((loop) => {
              gsap.killTweensOf(loop);
              loop.timeScale(boost);
              gsap.to(loop, { timeScale: self.direction, duration: 1 });
            });
          },
        });
        loops.forEach((l) => l.totalTime(l.duration() * 100));
      });
    },
    { scope: ref },
  );

  const half = Math.ceil(coursework.length / 2);
  return (
    <section ref={ref} className="marquee" aria-label="Coursework">
      {[coursework.slice(0, half), coursework.slice(half)].map((row, i) => (
        <div className="marquee-track" key={i}>
          {[...row, ...row].map((item, n) => (
            <span key={`${item}-${n}`} aria-hidden={n >= row.length}>{item}</span>
          ))}
        </div>
      ))}
    </section>
  );
}
