import { useEffect, useRef } from "react";
import { gsap } from "../../lib/motion";

/* A soft ring that trails the pointer and grows over anything interactive.
   The native cursor stays visible. */
export function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return undefined;
    const el = ref.current;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
      el.classList.add("is-on");
      el.classList.toggle("is-big", !!e.target.closest("a, button, input, textarea"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} className="cursor" aria-hidden="true" />;
}
