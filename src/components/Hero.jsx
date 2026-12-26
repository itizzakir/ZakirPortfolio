import { useRef } from "react";
import { personal } from "../constants/portfolio";
import { gsap, useGSAP, SplitText, MOTION, scrollToId } from "../lib/motion";
import { Aurora } from "./ui/Aurora";
import { Magnetic } from "./ui/Magnetic";

export function Hero() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(".hero-line", { type: "chars", mask: "chars" });
        const delay = document.querySelector(".loader") ? 1.7 : 0.1;
        gsap
          .timeline({ delay })
          .from(split.chars, { yPercent: 115, rotate: 6, stagger: 0.035, duration: 1.3 })
          .from(".hero-photo", { clipPath: "inset(100% 0 0 0 round 999px)", duration: 1.4, ease: "expo.inOut" }, 0.15)
          .from(".hero-photo img", { scale: 1.45, duration: 1.8 }, 0.3)
          .from(".hero-fade", { y: 28, opacity: 0, stagger: 0.09 }, 0.55);

        const exit = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-name", { yPercent: -22, ease: "none", scrollTrigger: exit });
        gsap.to(".hero-photo img", { yPercent: 12, ease: "none", scrollTrigger: { ...exit } });
        gsap.to(".aurora", { yPercent: 18, ease: "none", scrollTrigger: { ...exit } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="home" className="hero">
      <Aurora />
      <div className="wrap hero-grid">
        <p className="hero-status hero-fade"><i /> Open to full-stack opportunities</p>
        <h1 className="hero-name" aria-label={personal.name}>
          <span className="hero-line hero-small" aria-hidden="true">Md</span>
          <span className="hero-line" aria-hidden="true">Zakir</span>
          <span className="hero-line" aria-hidden="true">Hussain</span>
        </h1>
        <div className="hero-photo">
          <img src={personal.profileImage} alt={personal.name} width="640" height="640" fetchPriority="high" />
        </div>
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
