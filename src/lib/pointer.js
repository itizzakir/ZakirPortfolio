/* Cards: the lit border and the screenshot tilt follow the pointer. */
export function followPointer(e) {
  const card = e.target.closest(".case-body");
  if (!card || e.pointerType !== "mouse") return;
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  card.style.setProperty("--px", `${x * 100}%`);
  card.style.setProperty("--py", `${y * 100}%`);
  card.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
  card.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
}
