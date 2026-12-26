import { useRef } from "react";
import { techGroups } from "../constants/portfolio";
import { gsap, useGSAP, DESKTOP } from "../lib/motion";

const layers = [
  { name: "Browser", does: "The user clicks. React renders and Axios sends the call.", log: "GET /api/employees", tools: ["React.js", "Redux", "React Router", "Axios", "Tailwind CSS"] },
  { name: "Security", does: "The token is checked and the role decides what is allowed.", log: "JWT verified, role ADMIN", tools: ["Spring Security", "JWT", "RBAC"] },
  { name: "Service", does: "Business rules run behind a clean REST API.", log: "EmployeeService.findAll()", tools: ["Java", "Spring Boot", "REST APIs"] },
  { name: "Persistence", does: "Objects are mapped to tables without leaking into the API.", log: "repository.findAll()", tools: ["Spring Data JPA", "Hibernate ORM"] },
  { name: "Database", does: "The rows come back and the response travels up again.", log: "200 OK", tools: ["MySQL", "SQL"] },
];

export function Lifecycle() {
  const ref = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const root = ref.current;
        root.classList.add("is-live");
        const cards = gsap.utils.toArray(".layer");
        const logs = gsap.utils.toArray(".console-line");
        let active = -1;
        const light = (i) => {
          if (i === active) return;
          active = i;
          cards.forEach((c, n) => {
            c.classList.toggle("is-on", n === i);
            c.classList.toggle("is-done", n < i);
          });
          logs.forEach((l, n) => l.classList.toggle("is-on", n <= i));
        };
        light(0);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".lifecycle-pin",
              start: "top top",
              end: "+=260%",
              pin: true,
              scrub: 0.8,
              onUpdate: (self) => light(Math.min(layers.length - 1, Math.floor(self.progress * layers.length))),
            },
          })
          .fromTo(".rail-fill", { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0)
          .fromTo(".packet", { left: "0%" }, { left: "100%", ease: "none" }, 0);
        return () => root.classList.remove("is-live");
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="stack" className="lifecycle">
      <div className="lifecycle-pin">
        <div className="wrap">
          <h2>Follow one request through my stack</h2>
          <div className="rail" aria-hidden="true">
            <span className="rail-fill" />
            <span className="packet" />
          </div>
          <ol className="layers">
            {layers.map((layer) => (
              <li key={layer.name} className="layer">
                <h3>{layer.name}</h3>
                <p>{layer.does}</p>
                <ul>{layer.tools.map((t) => <li key={t}>{t}</li>)}</ul>
              </li>
            ))}
          </ol>
          <div className="console" aria-hidden="true">
            {layers.map((l) => <span key={l.name} className="console-line">{l.log}</span>)}
          </div>
        </div>
      </div>
      <div className="wrap toolbox">
        {techGroups.map((g) => (
          <div key={g.title} className="toolbox-row">
            <h3>{g.title}</h3>
            <p>{g.items.join(", ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
