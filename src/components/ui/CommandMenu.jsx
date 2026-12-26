import { useEffect, useRef, useState } from "react";
import { navItems, personal } from "../../constants/portfolio";
import { pauseScroll, scrollToId } from "../../lib/motion";
import { THEMES, applyTheme, readTheme } from "../../lib/theme";

const open = (url) => window.open(url, "_blank", "noopener,noreferrer");

const commands = [
  ...navItems.map((n) => ({ label: `Go to ${n.label}`, run: () => scrollToId(n.href.slice(1)) })),
  { label: "Switch dark or light", run: () => applyTheme({ ...readTheme(), mode: readTheme().mode === "dark" ? "light" : "dark" }) },
  ...THEMES.map((t) => ({ label: `Theme: ${t.name}`, run: () => applyTheme({ ...readTheme(), theme: t.id }) })),
  { label: "Copy email address", run: () => navigator.clipboard?.writeText(personal.email).catch(() => open(`mailto:${personal.email}`)) },
  { label: "Open GitHub", run: () => open(personal.github) },
  { label: "Open LinkedIn", run: () => open(personal.linkedin) },
  { label: "Download résumé", run: () => Object.assign(document.createElement("a"), { href: personal.resumeUrl, download: "" }).click() },
];

/* Ctrl+K (or the button in the corner) opens a searchable list of everything the site can do. */
export function CommandMenu() {
  const ref = useRef(null);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const found = commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()));

  const show = () => {
    if (ref.current.open) return;
    setQuery("");
    setAt(0);
    ref.current.showModal();
    pauseScroll(true);
  };
  const hide = () => ref.current.close();
  const run = (command) => {
    hide();
    pauseScroll(false);
    // let the menu leave the screen first, so theme effects are not hidden behind it
    if (command) setTimeout(command.run, 30);
  };

  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (ref.current.open) hide();
        else show();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const keys = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (at + (e.key === "ArrowDown" ? 1 : -1) + found.length) % (found.length || 1);
      setAt(next);
      ref.current.querySelectorAll("li")[next]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (found[at]) run(found[at]);
    }
  };

  return (
    <>
      <button type="button" className="dock-btn menu-btn" aria-label="Open the command menu (Ctrl+K)" title="Ctrl+K" onClick={show}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
      </button>
      <dialog ref={ref} className="menu" aria-label="Command menu" data-lenis-prevent onClose={() => pauseScroll(false)} onClick={(e) => e.target === ref.current && hide()}>
        <div className="menu-box">
          <input
            autoFocus
            value={query}
            placeholder="Type a command"
            aria-label="Search commands"
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            onKeyDown={keys}
          />
          <ul>
            {found.map((c, i) => (
              <li key={c.label}>
                <button type="button" className={i === at ? "is-at" : ""} onClick={() => run(c)} onPointerEnter={() => setAt(i)}>{c.label}</button>
              </li>
            ))}
            {found.length ? null : <li className="menu-none">Nothing matches that.</li>}
          </ul>
        </div>
      </dialog>
    </>
  );
}
