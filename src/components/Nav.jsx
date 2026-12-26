import { useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { gsap, useGSAP, ScrollTrigger, scrollToId, scramble } from "../lib/motion";
import { Magnetic } from "./ui/Magnetic";

const links = [
  ["Stack", "stack"],
  ["Work", "projects"],
  ["Journey", "journey"],
  ["Contact", "contact"],
];

export function Nav() {
  const ref = useRef(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useGSAP(
    () => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const hide = self.direction === 1 && self.scroll() > 200;
          gsap.to(ref.current, { yPercent: hide ? -160 : 0, duration: 0.6, overwrite: true });
          gsap.set(".nav-progress", { scaleX: self.progress });
        },
      });
    },
    { scope: ref },
  );

  const go = (id) => {
    if (pathname !== "/") navigate("/");
    else scrollToId(id);
  };

  return (
    <header ref={ref} className="nav">
      <button type="button" className="nav-logo" onClick={() => go("home")}>Zakir</button>
      <nav aria-label="Main">
        {links.map(([label, id]) => (
          <Magnetic key={id}>
            <button type="button" className={`nav-link nav-${id}`} onClick={() => go(id)} onPointerEnter={(e) => scramble(e.currentTarget)} aria-label={label}>{label}</button>
          </Magnetic>
        ))}
      </nav>
      <span className="nav-progress" aria-hidden="true" />
    </header>
  );
}
