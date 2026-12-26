import { flushSync } from "react-dom";
import { burn } from "./fire";

export const THEMES = [
  { id: "cobalt", name: "Cobalt" },
  { id: "synthwave", name: "Synthwave" },
  { id: "matrix", name: "Matrix" },
  { id: "lava", name: "Lava" },
  { id: "candy", name: "Candy" },
];

export function readTheme() {
  const d = document.documentElement.dataset;
  return { theme: d.theme || "cobalt", mode: d.mode || "dark" };
}

/* Colours as 0..1 triplets, for the WebGL layers. */
export function themeColors(...names) {
  const style = getComputedStyle(document.documentElement);
  return names.map((n) => {
    const hex = style.getPropertyValue(n).trim().slice(1);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  });
}

/* Switches theme: dark/light burns in from the click, a colour change grows as a circle. */
export function applyTheme(next, event, after) {
  const root = document.documentElement;
  const commit = () => {
    Object.assign(root.dataset, next);
    try {
      localStorage.setItem("zh-theme", next.theme);
      localStorage.setItem("zh-mode", next.mode);
    } catch {
      /* private mode: the choice just is not remembered */
    }
    window.dispatchEvent(new Event("themechange"));
    if (after) flushSync(after);
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || still) {
    commit();
    return;
  }
  const x = event?.clientX || window.innerWidth - 40;
  const y = event?.clientY || window.innerHeight - 40;
  if (root.classList.contains("burning")) return;
  if (next.mode !== readTheme().mode) {
    burn(x, y, commit);
    return;
  }
  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${y}px`);
  document.startViewTransition(commit);
}
