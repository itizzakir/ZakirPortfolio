import { useRef } from "react";
import { metrics } from "../../constants/portfolio";
import { gsap, useGSAP, MOTION } from "../../lib/motion";

const digits = Array.from({ length: 30 }, (_, i) => i % 10);

/* Numbers that roll into place like a station board. */
export function Odometer() {
  const ref = useRef(null);
  const shown = metrics.filter((m) => m.suffix !== "%");

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap.utils.toArray(".reel").forEach((reel, i) => {
          gsap.fromTo(reel, { y: 0, yPercent: 0 }, {
            y: 0,
            yPercent: -Number(reel.dataset.stop) * (100 / digits.length),
            duration: 1.6,
            delay: i * 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <ul ref={ref} className="odometer">
      {shown.map((m) => (
        <li key={m.label}>
          <strong aria-label={`${m.value}${m.suffix}`}>
            {String(m.value).split("").map((d, i) => {
              const stop = 20 + Number(d);
              return (
                <span key={i} className="digit" aria-hidden="true">
                  {/* without motion the reel simply rests on the number */}
                  <span className="reel" data-stop={stop} style={{ transform: `translateY(${-stop * (100 / digits.length)}%)` }}>
                    {digits.map((n, k) => <i key={k}>{n}</i>)}
                  </span>
                </span>
              );
            })}
            <span aria-hidden="true">{m.suffix}</span>
          </strong>
          <span>{m.label}</span>
        </li>
      ))}
    </ul>
  );
}
