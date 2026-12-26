import { useRef } from "react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { gsap, useGSAP, MOTION } from "../../lib/motion";
import { signatureBox, signaturePaths } from "../../constants/signature";

gsap.registerPlugin(DrawSVGPlugin);

/* The name writes itself letter by letter, then fills with ink. */
export function Signature() {
  const ref = useRef(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const paths = ref.current.querySelectorAll("path");
        gsap
          .timeline({ scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } })
          .fromTo(paths, { drawSVG: "0%", fillOpacity: 0 }, { drawSVG: "100%", duration: 0.5, stagger: 0.2, ease: "power1.inOut" })
          .to(paths, { fillOpacity: 1, duration: 0.8, stagger: 0.05, ease: "power1.out" }, "-=0.6");
      });
    },
    { scope: ref },
  );

  return (
    <svg ref={ref} className="signature" viewBox={signatureBox} role="img" aria-label="Zakir Hussain">
      {signaturePaths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
