/* Lets the page hold back heavy work until the intro has finished. */
let done = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isIntroDone = () => done;

export function finishIntro() {
  if (done) return;
  done = true;
  window.dispatchEvent(new Event("introdone"));
}

export function onIntroDone(fn) {
  if (done) {
    fn();
    return () => {};
  }
  window.addEventListener("introdone", fn, { once: true });
  return () => window.removeEventListener("introdone", fn);
}
