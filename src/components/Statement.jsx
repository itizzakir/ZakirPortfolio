import { useRef } from "react";
import { personal } from "../constants/portfolio";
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
        gsap.fromTo(
          ".portrait",
          { clipPath: "circle(12% at 50% 50%)", rotate: -14 },
          { clipPath: "circle(72% at 50% 50%)", rotate: 0, ease: "none", scrollTrigger: { trigger: ".portrait", start: "top 95%", end: "center 50%", scrub: true } },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="about" className="section">
      <div className="wrap statement-grid">
        <p className="statement-text">{personal.summary}</p>
        <div className="portrait">
          <img src={personal.profileImage} alt={personal.name} width="640" height="640" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
