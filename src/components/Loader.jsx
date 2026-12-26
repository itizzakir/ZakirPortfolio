import { useEffect, useState } from "react";
import { finishIntro, isIntroDone } from "../lib/intro";

const boot = ["Starting PortfolioApplication", "JWT filter chain ready", "Connected to MySQL", "Started on port 8080"];
const word = "ZAKIR";

/* Opening sequence: boot log, name slamming in, coloured shutters lifting.
   Everything moves with CSS transform and opacity only, so the browser can run it
   off the main thread and it stays smooth while the page loads. Tap to skip. */
export function Loader() {
  const [done, setDone] = useState(isIntroDone);
  const [play, setPlay] = useState(false);
  const finish = () => {
    finishIntro();
    setDone(true);
  };

  useEffect(() => {
    if (done) return undefined;
    let live = true;
    // Start once the display font is in, so letters do not change shape mid-flight.
    const fontWait = Promise.race([
      document.fonts.load('800 100px "Bricolage Grotesque Variable"'),
      new Promise((resolve) => setTimeout(resolve, 700)),
    ]);
    fontWait.finally(() => requestAnimationFrame(() => live && setPlay(true)));
    // Never leave a visitor stuck on the intro, whatever the device does.
    const failsafe = setTimeout(finish, 5000);
    return () => {
      live = false;
      clearTimeout(failsafe);
    };
  }, [done]);

  if (done) return null;
  return (
    <div className={`intro${play ? " is-playing" : ""}`} aria-hidden="true" onClick={finish}>
      <div className="intro-shutters">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className="intro-shutter" style={{ "--i": i }} onAnimationEnd={i === 4 ? finish : undefined} />
        ))}
      </div>
      <div className="intro-content">
        <i className="intro-ring" />
        <i className="intro-ring" />
        <i className="intro-ring" />
        <div className="intro-log">{boot.map((line, i) => <span key={line} style={{ "--i": i }}>{line}</span>)}</div>
        <div className="intro-word">
          {[...word].map((c, i) => <span key={i} className="intro-letter" style={{ "--i": i }}>{c}</span>)}
        </div>
        <div className="intro-foot">
          <span className="intro-bar"><i /></span>
          <span>Tap to skip</span>
        </div>
      </div>
    </div>
  );
}
