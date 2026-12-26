import { useRef } from "react";
import { personal } from "../constants/portfolio";
import { Badge } from "./ui/Badge";
import { Odometer } from "./ui/Odometer";
import { gsap, useGSAP, SplitText, MOTION } from "../lib/motion";

export function Statement() {
  const ref = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(".statement-text", { type: "words" });
        gsap.fromTo(
          split.words,
          { opacity: 0.12 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: ".statement-text", start: "top 82%", end: "bottom 48%", scrub: 0.6 },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="about" className="section">
      <div className="wrap statement-grid">
        <p className="statement-text">{personal.summary}</p>
        <Badge />
      </div>
      <div className="wrap">
        <Odometer />
      </div>
    </section>
  );
}
