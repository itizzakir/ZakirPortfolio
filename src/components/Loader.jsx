import { useRef, useState } from "react";
import { gsap, useGSAP } from "../lib/motion";

let played = false;

export function Loader() {
  const ref = useRef(null);
  const [done, setDone] = useState(
    () => played || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useGSAP(
    () => {
      if (done) return;
      const count = { v: 0 };
      const label = ref.current.querySelector(".loader-count");
      gsap
        .timeline({
          onComplete: () => {
            played = true;
            setDone(true);
          },
        })
        .to(count, {
          v: 100,
          duration: 1.1,
          ease: "power2.inOut",
          onUpdate: () => {
            label.textContent = Math.round(count.v);
          },
        })
        .to(".loader-inner", { yPercent: -40, opacity: 0, duration: 0.45, ease: "power2.in" })
        .to(ref.current, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, "-=0.1");
    },
    { scope: ref },
  );

  if (done) return null;
  return (
    <div ref={ref} className="loader" aria-hidden="true">
      <div className="loader-inner">
        <span className="loader-count">0</span>
        <span>Md Zakir Hussain</span>
      </div>
    </div>
  );
}
