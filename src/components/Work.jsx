import { useRef } from "react";
import { projects } from "../constants/portfolio";
import { gsap, useGSAP, DESKTOP } from "../lib/motion";
import { Magnetic } from "./ui/Magnetic";

const tones = ["cobalt", "coral", "lilac", "ink", "paper"];

export function Work() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const cards = gsap.utils.toArray(".case");
        cards.forEach((card, i) => {
          gsap.from(card.querySelectorAll(".chip"), {
            x: 90,
            opacity: 0,
            stagger: 0.08,
            scrollTrigger: { trigger: card.parentElement, start: "top 65%", toggleActions: "play none none reverse" },
          });
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card.querySelector(".case-body"), {
            scale: 0.92,
            filter: "brightness(0.55)",
            ease: "none",
            scrollTrigger: { trigger: next.parentElement, start: "top bottom", end: "top 12%", scrub: true },
          });
        });
      });
    },
    { scope: ref },
  );

  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={ref} id="projects" className="section work">
      <div className="wrap">
        <h2>Selected work</h2>
        <div className="cases">
          {projects.map((p, i) => (
            <div className="case-slot" key={p.name} style={{ "--i": i }}>
              <article className="case">
                <div className={`case-body tone-${tones[i % tones.length]}`} onPointerMove={tilt}>
                  <div className="case-copy">
                    <h3>{p.name}</h3>
                    <p className="case-title">{p.title}</p>
                    <ul className="case-points">{p.description.map((d) => <li key={d}>{d}</li>)}</ul>
                    <p className="case-tech">{p.tech.join(", ")}</p>
                    <div className="case-links">
                      <Magnetic><a className="btn btn-solid" href={p.live} target="_blank" rel="noreferrer">Open live demo</a></Magnetic>
                      <Magnetic><a className="btn" href={p.github} target="_blank" rel="noreferrer">View code</a></Magnetic>
                    </div>
                  </div>
                  <div className="case-art">
                    <p>{p.preview.headline}</p>
                    {p.preview.items.map((item) => <span className="chip" key={item}>{item}</span>)}
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
