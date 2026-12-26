import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "../lib/motion";

let played = false;
const boot = ["Starting PortfolioApplication", "JWT filter chain ready", "Connected to MySQL", "Started on port 8080"];
const word = "ZAKIR";

/* Opening sequence: a Spring-style boot log, the name slamming in letter by letter,
   then coloured shutters lifting off the page. Tap to skip. */
export function Loader() {
  const ref = useRef(null);
  const timeline = useRef(null);
  const [done, setDone] = useState(
    () => played || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const finish = () => {
    played = true;
    setDone(true);
  };

  // Never leave a visitor stuck on the intro, whatever the device does.
  useEffect(() => {
    const id = setTimeout(finish, 6000);
    return () => clearTimeout(id);
  }, []);

  useGSAP(
    () => {
      if (done) return;
      const count = { v: 0 };
      const label = ref.current.querySelector(".intro-count");
      timeline.current = gsap
        .timeline({ onComplete: finish })
        .to(count, { v: 100, duration: 1.6, ease: "power3.inOut", onUpdate: () => { label.textContent = `${Math.round(count.v)}%`; } }, 0)
        .from(".intro-ring", { scale: 0, rotate: -180, stagger: 0.08, duration: 1.4 }, 0)
        .to(".intro-ring", { rotate: (i) => (i % 2 ? -200 : 200), duration: 2.6, ease: "none" }, 0.1)
        .from(".intro-log span", { x: -30, opacity: 0, stagger: 0.32, duration: 0.5 }, 0.1)
        .from(".intro-letter", { yPercent: 130, rotate: () => gsap.utils.random(-40, 40), scale: 2.2, opacity: 0, stagger: 0.12, duration: 0.8, ease: "back.out(1.6)" }, 0.25)
        .to(".intro-letter", { yPercent: -18, stagger: 0.05, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" }, 1.55)
        .to(".intro-content", { scale: 1.6, opacity: 0, duration: 0.5, ease: "power3.in" }, 2.1)
        .to(".intro-shutter", { yPercent: -120, stagger: 0.07, duration: 0.8, ease: "expo.inOut" }, 2.4);
    },
    { scope: ref },
  );

  if (done) return null;
  return (
    <div ref={ref} className="intro" aria-hidden="true" onClick={() => timeline.current?.progress(1)}>
      <div className="intro-shutters">
        {[0, 1, 2, 3, 4].map((i) => <i key={i} className="intro-shutter" />)}
      </div>
      <div className="intro-content">
        <i className="intro-ring" />
        <i className="intro-ring" />
        <i className="intro-ring" />
        <div className="intro-log">{boot.map((line) => <span key={line}>{line}</span>)}</div>
        <div className="intro-word">
          {[...word].map((c, i) => <span key={i} className="intro-letter">{c}</span>)}
        </div>
        <div className="intro-foot">
          <span className="intro-count">0%</span>
          <span>Tap to skip</span>
        </div>
      </div>
    </div>
  );
}
