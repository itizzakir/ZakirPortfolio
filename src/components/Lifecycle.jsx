import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, MOTION } from "../lib/motion";
import { Toolbox } from "./Toolbox";

const layers = [
  { name: "Browser", does: "The user clicks. React renders and Axios sends the call.", tools: ["React.js", "Redux", "React Router", "Axios", "Tailwind CSS"] },
  { name: "Security", does: "The token is checked and the role decides what is allowed.", tools: ["Spring Security", "JWT", "RBAC"] },
  { name: "Service", does: "Business rules run behind a clean REST API.", tools: ["Java", "Spring Boot", "REST APIs"] },
  { name: "Persistence", does: "Objects are mapped to tables without leaking into the API.", tools: ["Spring Data JPA", "Hibernate ORM"] },
  { name: "Database", does: "The rows come back and the response travels up again.", tools: ["MySQL", "SQL"] },
];

// Each scenario lists what every layer logs on the way in. The last entry is where the request turns back.
const scenarios = [
  {
    label: "Admin lists employees", request: "GET /api/employees", status: "200 OK",
    steps: ["Axios sends the call with a token", "JWT verified, role ADMIN", "EmployeeService.findAll()", "repository.findAll()", "2 rows selected"],
    body: `[\n  { "id": 1, "name": "Asha", "dept": "QA" },\n  { "id": 2, "name": "Ravi", "dept": "Dev" }\n]`,
  },
  {
    label: "No token", request: "GET /api/employees", status: "401 Unauthorized",
    steps: ["Axios sends the call without a token", "No JWT found, request rejected"],
    body: `{ "error": "Sign in first" }`,
  },
  {
    label: "User tries to delete", request: "DELETE /api/employees/2", status: "403 Forbidden",
    steps: ["Axios sends the call with a token", "JWT verified, role USER cannot delete"],
    body: `{ "error": "Admins only" }`,
  },
  {
    label: "Empty name", request: "POST /api/employees", status: "400 Bad Request",
    steps: ["Axios sends an empty name", "JWT verified, role ADMIN", "Validation failed, nothing is saved"],
    body: `{ "name": "must not be blank" }`,
  },
];

export function Lifecycle() {
  const ref = useRef(null);
  const timeline = useRef(null);
  const [pick, setPick] = useState(0);
  const [at, setAt] = useState(-1);
  const [lines, setLines] = useState([]);
  const [done, setDone] = useState(false);

  const send = useCallback((index) => {
    const { request, steps, status } = scenarios[index];
    const last = steps.length - 1;
    const dot = ref.current.querySelector(".packet-run");
    const x = (i) => i * 20 + 10;
    const animate = window.matchMedia(MOTION).matches;
    timeline.current?.kill();
    setPick(index);
    setDone(false);
    setLines([request]);
    setAt(-1);
    const tl = gsap.timeline({ defaults: { duration: 0.45, ease: "power2.inOut" } });
    tl.set(dot, { xPercent: x(0) });
    steps.forEach((text, i) => {
      tl.to(dot, { xPercent: x(i) }).call(() => {
        setAt(i);
        setLines((l) => [...l, text]);
      }, null, ">").to({}, { duration: 0.3 });
    });
    tl.to(dot, { xPercent: x(0), duration: 0.2 + last * 0.15 }).call(() => {
      setDone(true);
      setLines((l) => [...l, status]);
    });
    timeline.current = tl;
    if (!animate) tl.progress(1);
  }, []);

  // run the first request by itself once the section is on screen
  useEffect(() => {
    gsap.set(ref.current.querySelector(".packet-run"), { xPercent: 10 });
    const st = ScrollTrigger.create({ trigger: ref.current.querySelector(".layers"), start: "top 75%", once: true, onEnter: () => send(0) });
    return () => {
      st.kill();
      timeline.current?.kill();
    };
  }, [send]);

  const { steps, status, body } = scenarios[pick];
  const stop = steps.length - 1;
  const failed = !status.startsWith("2");
  const state = (i) => {
    if (i === at && failed && i === stop) return " is-blocked";
    if (i === at && !done) return " is-on";
    return i <= at ? " is-done" : "";
  };

  return (
    <section ref={ref} id="stack" className="lifecycle">
      <div className="lifecycle-play wrap">
        <h2>Follow one request through my stack</h2>
        <p className="play-hint">Pick a request and watch where it goes. This is a simulation.</p>
        <div className="play-picks">
          {scenarios.map((s, i) => (
            <button key={s.label} type="button" className="play-pick" aria-pressed={i === pick} onClick={() => send(i)}>{s.label}</button>
          ))}
          <button type="button" className="btn btn-solid" onClick={() => send(pick)}>Send request</button>
        </div>
        <div className="rail" aria-hidden="true">
          <span className="packet-run"><i className="packet" /></span>
        </div>
        <ol className="layers">
          {layers.map((layer, i) => (
            <li key={layer.name} className={`layer${state(i)}`}>
              <h3>{layer.name}</h3>
              <p>{layer.does}</p>
              <ul>{layer.tools.map((t) => <li key={t}>{t}</li>)}</ul>
            </li>
          ))}
        </ol>
        <div className="play-out">
          <ol className="console">
            {lines.map((l, i) => <li key={i}>{l}</li>)}
          </ol>
          <div className="response" aria-live="polite">
            <strong className={done ? (failed ? "is-bad" : "is-good") : ""}>{done ? status : "Waiting for response"}</strong>
            <pre>{done ? body : ""}</pre>
          </div>
        </div>
      </div>
      <Toolbox />
    </section>
  );
}
