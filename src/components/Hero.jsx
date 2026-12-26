import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { personal } from "../constants/portfolio";
import { gsap, useGSAP, SplitText, MOTION, scrollToId } from "../lib/motion";
import { onIntroDone } from "../lib/intro";
import { Aurora } from "./ui/Aurora";
import { Magnetic } from "./ui/Magnetic";
import { Spotlight } from "./ui/Effects";

const Particles = lazy(() => import("./ui/Particles"));

export function Hero() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  // The 3D points are costly to set up, so they wait until the name has finished animating in.
  useEffect(() => {
    let timer;
    const off = onIntroDone(() => {
      timer = setTimeout(() => setReady(true), 1500);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(".hero-line", { type: "chars", mask: "chars" });
        const enter = gsap
          .timeline({ paused: true })
          .from(split.chars, { yPercent: 115, rotate: 6, stagger: 0.035, duration: 1.3 })
          .from(".hero-fade", { y: 28, opacity: 0, stagger: 0.09 }, 0.55);

        const off = onIntroDone(() => enter.play());

        const exit = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-name", { yPercent: -22, ease: "none", scrollTrigger: exit });
        gsap.to(".aurora", { yPercent: 18, ease: "none", scrollTrigger: { ...exit } });
        return off;
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="home" className="hero">
      <Aurora />
      <Spotlight />
      {ready ? (
        <Suspense fallback={null}>
          <Particles />
        </Suspense>
      ) : null}
      <div className="wrap hero-grid">
        <p className="hero-status hero-fade"><i /> Open to full-stack opportunities</p>
        <h1 className="hero-name" aria-label={personal.name}>
          <span className="hero-line hero-small" aria-hidden="true">Md</span>
          <span className="hero-line" aria-hidden="true">Zakir</span>
          <span className="hero-line" aria-hidden="true">Hussain</span>
        </h1>
        <div className="hero-foot">
          <p className="hero-fade">
            {personal.role} in Hyderabad. I build web apps with Spring Boot, React and MySQL, secured properly from the first request.
          </p>
          <div className="hero-actions hero-fade">
            <Magnetic>
              <button type="button" className="btn btn-solid" onClick={() => scrollToId("projects")}>See my work</button>
            </Magnetic>
            <Magnetic>
              <a className="btn" href={personal.resumeUrl} download>Download résumé</a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
