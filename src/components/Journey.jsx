import { useRef } from "react";
import { certifications, education, experience } from "../constants/portfolio";
import { gsap, useGSAP, MOTION } from "../lib/motion";
import { Beams } from "./ui/Effects";

export function Journey() {
  const ref = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo(
          ".timeline-line",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: 0.5 } },
        );
        gsap.fromTo(
          ".timeline-track",
          { yPercent: 0 },
          { yPercent: 100, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: 0.5 } },
        );
        gsap.utils.toArray(".stop").forEach((stop) => {
          gsap.from(stop.children, { y: 40, opacity: 0, stagger: 0.08, scrollTrigger: { trigger: stop, start: "top 80%" } });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="journey" className="section journey">
      <Beams />
      <div className="wrap journey-grid">
        <div className="journey-head">
          <h2>Where I learned it</h2>
          <ul className="certs">
            {certifications.map((c) => (
              <li key={c.title}>
                {c.link ? <a href={c.link} target="_blank" rel="noreferrer">{c.title}</a> : <span>{c.title}</span>}
                <small>{c.issuer}{/^\d/.test(c.year) ? `, ${c.year}` : ""}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="timeline">
          <span className="timeline-line" aria-hidden="true" />
          <span className="timeline-track" aria-hidden="true"><i /></span>
          <article className="stop">
            <time>{experience.duration}</time>
            <h3>{experience.role}</h3>
            <p>{experience.company}, {experience.location}</p>
            <ul>{experience.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
            <a href={experience.certificate} target="_blank" rel="noreferrer">View internship certificate</a>
          </article>
          {education.map((e) => (
            <article className="stop" key={e.school}>
              <time>{e.period}</time>
              <h3>{e.degree}</h3>
              <p>{e.school}, {e.location}</p>
              <p>{e.score}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
