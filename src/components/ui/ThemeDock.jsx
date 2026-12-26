import { useEffect, useState } from "react";
import { THEMES, applyTheme, readTheme } from "../../lib/theme";
import { CommandMenu } from "./CommandMenu";

export function ThemeDock() {
  const [state, setState] = useState(readTheme);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !e.target.closest(".dock")) setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", close);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", close);
    };
  }, [open]);

  // the command menu can change the theme too
  useEffect(() => {
    const sync = () => setState(readTheme());
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);

  const set = (patch, e) => {
    const next = { ...state, ...patch };
    applyTheme(next, e, () => setState(next));
  };
  const dark = state.mode === "dark";

  return (
    <div className="dock">
      <CommandMenu />
      {open ? (
        <div className="dock-panel" role="group" aria-label="Colour theme">
          {THEMES.map((t) => (
            <button key={t.id} type="button" className="swatch" aria-pressed={state.theme === t.id} onClick={(e) => set({ theme: t.id }, e)}>
              <i data-swatch={t.id} />
              {t.name}
            </button>
          ))}
        </div>
      ) : null}
      <button type="button" className="dock-btn" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={(e) => set({ mode: dark ? "light" : "dark" }, e)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {dark ? (
            <path d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m11.4 0 1.4 1.4M4.9 4.9l1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
          ) : (
            <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
          )}
        </svg>
      </button>
      <button type="button" className="dock-btn dock-themes" aria-label="Choose a colour theme" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <i data-swatch={state.theme} />
      </button>
    </div>
  );
}
