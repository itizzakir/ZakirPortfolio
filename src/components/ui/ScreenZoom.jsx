import { useLayoutEffect, useRef } from "react";
import { gsap, MOTION, pauseScroll } from "../../lib/motion";

/* A project screenshot grows from its card to full screen, and shrinks back. Only transforms move. */
export function ScreenZoom({ project, source, onClose }) {
  const ref = useRef(null);
  const close = useRef(() => {});

  useLayoutEffect(() => {
    const dialog = ref.current;
    const figure = dialog.querySelector(".zoom-figure");
    const rest = dialog.querySelectorAll(".zoom-shade, .zoom-actions");
    const time = window.matchMedia(MOTION).matches ? 0.6 : 0;
    dialog.showModal();
    pauseScroll(true);
    const offset = () => {
      const from = source.getBoundingClientRect();
      const to = figure.getBoundingClientRect();
      return {
        x: from.left + from.width / 2 - (to.left + to.width / 2),
        y: from.top + from.height / 2 - (to.top + to.height / 2),
        scale: from.width / to.width,
      };
    };
    const start = offset();
    gsap.set(source, { visibility: "hidden" });
    const tl = gsap
      .timeline()
      .fromTo(figure, start, { x: 0, y: 0, scale: 1, duration: time, ease: "power3.inOut" })
      .fromTo(rest, { opacity: 0 }, { opacity: 1, duration: time, ease: "none" }, 0);
    close.current = () => tl.eventCallback("onReverseComplete", onClose).reverse();

    return () => {
      tl.kill();
      gsap.set(source, { clearProps: "visibility" });
      pauseScroll(false);
      dialog.close();
    };
  }, [source, onClose]);

  return (
    <dialog
      ref={ref}
      className="zoom"
      aria-label={`${project.name} screenshot`}
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
    >
      <div className="zoom-shade" onClick={() => close.current()} />
      <figure className="zoom-figure">
        <img src={project.image} alt={`${project.name} home page`} width="1100" height="688" />
      </figure>
      <div className="zoom-actions">
        <a className="btn btn-solid" href={project.live} target="_blank" rel="noreferrer">Open live demo</a>
        <button type="button" className="btn" onClick={() => close.current()}>Close</button>
      </div>
    </dialog>
  );
}
