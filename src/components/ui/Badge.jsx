import { useEffect, useRef } from "react";
import { personal } from "../../constants/portfolio";
import { MOTION } from "../../lib/motion";

/* An ID card on a strap: drag it and let go, it swings like a pendulum. Only transforms change,
   and the loop stops as soon as the card is at rest. */
export function Badge() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia(MOTION).matches) return undefined;
    const stage = ref.current;
    const swing = stage.querySelector(".badge-swing");
    const card = stage.querySelector(".badge-card");
    let angle = 0; // degrees
    let speed = 0;
    let pull = 0; // strap stretch in px
    let pullSpeed = 0;
    let held = false;
    let raf = 0;
    let last = 0;
    let goal = [0, 0];

    const paint = () => {
      swing.style.transform = `translateY(${pull}px) rotate(${angle}deg)`;
    };
    const step = (now) => {
      // fixed small time steps, so it moves the same on 60 Hz and 144 Hz screens
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      while (dt > 0) {
        const h = Math.min(dt, 1 / 240);
        dt -= h;
        speed += (held ? (goal[0] - angle) * 260 - speed * 28 : -angle * 22 - speed * 1.3) * h;
        pullSpeed += (held ? (goal[1] - pull) * 260 - pullSpeed * 28 : -pull * 180 - pullSpeed * 12) * h;
        angle += speed * h;
        pull += pullSpeed * h;
      }
      paint();
      const still = !held && Math.abs(angle) < 0.05 && Math.abs(speed) < 0.3 && Math.abs(pull) < 0.3;
      raf = still ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const aim = (e) => {
      const r = stage.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = Math.max(e.clientY - r.top, 40);
      const length = card.offsetTop + card.offsetHeight / 2;
      goal = [
        Math.max(-50, Math.min(50, (-Math.atan2(dx, dy) * 180) / Math.PI)),
        Math.max(-20, Math.min(50, Math.hypot(dx, dy) - length)),
      ];
    };
    const down = (e) => {
      held = true;
      card.setPointerCapture(e.pointerId);
      aim(e);
      wake();
    };
    const move = (e) => held && aim(e);
    const up = () => {
      held = false;
    };
    // a first push when it scrolls into view
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      speed = 70;
      wake();
    }, { threshold: 0.4 });
    io.observe(stage);
    card.addEventListener("pointerdown", down);
    card.addEventListener("pointermove", move);
    card.addEventListener("pointerup", up);
    card.addEventListener("pointercancel", up);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      card.removeEventListener("pointerdown", down);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerup", up);
      card.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div ref={ref} className="badge">
      <div className="badge-swing">
        <span className="badge-strap" aria-hidden="true" />
        <div className="badge-card">
          <div className="badge-photo">
            <b aria-hidden="true">ZH</b>
            <img src={personal.profileImage} alt={personal.name} width="640" height="640" loading="lazy" draggable="false" onError={(e) => (e.currentTarget.style.display = "none")} />
          </div>
          <h3>{personal.name}</h3>
          <p>{personal.role}</p>
          <small>Drag me</small>
        </div>
      </div>
    </div>
  );
}
