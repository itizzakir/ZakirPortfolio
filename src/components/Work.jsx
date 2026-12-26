import { useCallback, useRef, useState } from "react";
import { projects } from "../constants/portfolio";
import { gsap, useGSAP, ScrollTrigger, DESKTOP, scrollToY } from "../lib/motion";
import { Magnetic } from "./ui/Magnetic";
import { followPointer } from "../lib/pointer";
import { ScreenZoom } from "./ui/ScreenZoom";

const tones = ["cobalt", "coral", "lilac", "ink", "paper"];

export function Work() {
  const ref = useRef(null);
  const [zoom, setZoom] = useState(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  const openZoom = (e, project) => {
    // ctrl, cmd and shift clicks still open the demo in a new tab
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setZoom({ project, source: e.currentTarget });
  };

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const root = ref.current;
        root.classList.add("is-horizontal");
        const track = root.querySelector(".cases");
        const distance = () => track.scrollWidth - track.parentElement.clientWidth;
        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".work-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(".work-meter i", { scaleX: self.progress });
            },
          },
        });
        gsap.utils.toArray(".case").forEach((card, i) => {
          if (i === 0) return;
          gsap.from(card.querySelectorAll(".chip"), {
            x: 120,
            opacity: 0,
            stagger: 0.07,
            scrollTrigger: { trigger: card, containerAnimation: slide, start: "left 75%", toggleActions: "play none none reverse" },
          });
          gsap.from(card.querySelector(".case-body"), {
            rotateY: -28,
            scale: 0.84,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: slide, start: "left right", end: "left 30%", scrub: true },
          });
        });
        return () => {
          root.classList.remove("is-horizontal");
        };
      });
    },
    { scope: ref },
  );

  const reveal = (e) => {
    const slot = e.target.closest(".case-slot");
    const st = ScrollTrigger.getAll().find((t) => t.pin && t.trigger.classList.contains("work-pin"));
    if (!slot || !st || !e.target.matches(":focus-visible")) return;
    ref.current.querySelector(".work-pin").scrollLeft = 0;
    const max = slot.parentElement.scrollWidth - slot.parentElement.parentElement.clientWidth;
    scrollToY(st.start + Math.min(max, slot.offsetLeft));
  };

  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <section ref={ref} id="projects" onPointerMove={followPointer} className="section work">
      <div className="wrap work-pin">
        <h2>Selected work</h2>
        <div className="cases" onFocus={reveal}>
          {projects.map((p, i) => (
            <div className="case-slot" key={p.name}>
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
                    <a className="shot" href={p.live} target="_blank" rel="noreferrer" aria-label={`Enlarge the ${p.name} screenshot`} onClick={(e) => openZoom(e, p)}>
                      <span className="shot-bar" aria-hidden="true">
                        <i /><i /><i />
                        <b>{new URL(p.live).host}</b>
                      </span>
                      <img src={p.image} alt={`${p.name} home page`} width="1100" height="688" loading="eager" decoding="async" fetchPriority="low" />
                    </a>
                    <p>{p.preview.headline}</p>
                    <div className="chips">
                      {p.preview.items.map((item) => <span className="chip" key={item}>{item}</span>)}
                    </div>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
        <span className="work-meter" aria-hidden="true"><i /></span>
      </div>
      {zoom && <ScreenZoom {...zoom} onClose={closeZoom} />}
    </section>
  );
}
