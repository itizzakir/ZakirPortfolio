import { useEffect, useRef } from "react";
import Matter from "matter-js";
import { techGroups } from "../constants/portfolio";

const tools = techGroups.flatMap((g, i) => g.items.map((name) => ({ name, tone: i % 4 })));

/* Every tool is a physical pill: they drop in, pile up and can be thrown. */
export function Toolbox() {
  const ref = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const box = ref.current;
    const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events, Runner } = Matter;
    const pills = [...box.querySelectorAll(".pill")];
    let cleanup = null;

    const start = () => {
      box.classList.add("is-physics");
      const W = box.clientWidth;
      const H = box.clientHeight;
      const engine = Engine.create();
      const wall = { isStatic: true };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + 50, W * 2, 100, wall),
        Bodies.rectangle(-50, -H, 100, H * 4, wall),
        Bodies.rectangle(W + 50, -H, 100, H * 4, wall),
      ]);
      // Read every pill's size once: reading it again after each move forces a new layout.
      const sizes = pills.map((el) => [el.offsetWidth, el.offsetHeight]);
      const bodies = pills.map((el, i) => {
        const [w, h] = sizes[i];
        const body = Bodies.rectangle(w / 2 + Math.random() * Math.max(1, W - w), -60 - i * 45, w, h, {
          chamfer: { radius: h / 2 - 1 }, restitution: 0.45, friction: 0.25,
        });
        Body.setAngle(body, (Math.random() - 0.5) * 0.8);
        return body;
      });
      Composite.add(engine.world, bodies);

      let drag = null;
      if (window.matchMedia("(pointer: fine)").matches) {
        const mouse = Mouse.create(box);
        // Let the page keep scrolling while the pointer is over the box.
        box.removeEventListener("wheel", mouse.mousewheel);
        drag = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.15 } });
        Composite.add(engine.world, drag);
      }
      const kick = () => bodies.forEach((b) => Body.setVelocity(b, { x: (Math.random() - 0.5) * 14, y: -8 - Math.random() * 14 }));
      box.addEventListener("dblclick", kick);

      const paint = () => bodies.forEach((b, i) => {
        const [w, h] = sizes[i];
        pills[i].style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      });
      Events.on(engine, "afterUpdate", paint);
      const runner = Runner.create();
      // Only simulate while the box can be seen.
      const onScreen = new IntersectionObserver(([e]) => (e.isIntersecting ? Runner.run(runner, engine) : Runner.stop(runner)));
      onScreen.observe(box);

      cleanup = () => {
        onScreen.disconnect();
        Runner.stop(runner);
        Events.off(engine, "afterUpdate", paint);
        box.removeEventListener("dblclick", kick);
        if (drag) {
          const { element, mousemove, mousedown, mouseup } = drag.mouse;
          element.removeEventListener("mousemove", mousemove);
          element.removeEventListener("mousedown", mousedown);
          element.removeEventListener("mouseup", mouseup);
        }
        Engine.clear(engine);
        box.classList.remove("is-physics");
        pills.forEach((el) => { el.style.transform = ""; });
      };
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        start();
      }
    }, { threshold: 0.35 });
    io.observe(box);
    return () => {
      io.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <div className="wrap">
      <h3 className="toybox-title">Everything in my toolbox. Grab one and throw it.</h3>
      <ul ref={ref} className="toybox">
        {tools.map((t) => <li key={t.name} className={`pill pill-${t.tone}`}>{t.name}</li>)}
      </ul>
    </div>
  );
}
