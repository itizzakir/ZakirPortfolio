import { useEffect, useRef, useState } from "react";
import { personal } from "../constants/portfolio";
import { gsap, useGSAP, ScrollTrigger, MOTION } from "../lib/motion";

const USER = personal.github.split("/").filter(Boolean).pop();
const API = `https://github-contributions-api.jogruber.de/v4/${USER}?y=last`;
const EMPTY = Array.from({ length: 371 }, (_, i) => ({ date: `empty-${i}`, level: 0 }));

const day = (date) => new Date(`${date}T00:00:00`);
const format = (date, options) => day(date).toLocaleDateString("en-GB", options);

/* A month name above the first week of each month. */
function monthLabels(days, offset) {
  const labels = [];
  let last = -1;
  days.forEach((d, i) => {
    const month = day(d.date).getMonth();
    if (month === last) return;
    last = month;
    const column = Math.floor((i + offset) / 7) + 1;
    if (labels.length && column - labels[labels.length - 1].column < 3) labels.pop();
    labels.push({ column, name: format(d.date, { month: "short" }) });
  });
  return labels;
}

/* GitHub contributions for the last year, fetched fresh on each visit. */
export function Activity() {
  const ref = useRef(null);
  const scroller = useRef(null);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    fetch(API, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((json) => {
        if (!json.contributions?.length) throw new Error("no data");
        setData(json);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setFailed(true);
      });
    return () => abort.abort();
  }, []);

  const days = data?.contributions ?? EMPTY;
  const offset = data ? day(days[0].date).getDay() : 0;
  const weeks = Math.ceil((days.length + offset) / 7);

  useGSAP(
    () => {
      if (!data) return;
      // on narrow screens start at the newest weeks
      scroller.current.scrollLeft = scroller.current.scrollWidth;
      ScrollTrigger.refresh();
      gsap.matchMedia().add(MOTION, () => {
        gsap.from(".heat-cells i", {
          scale: 0,
          opacity: 0,
          duration: 0.5,
          ease: "back.out(2)",
          stagger: { amount: 1.2, grid: [7, weeks], from: "start", axis: "x" },
          scrollTrigger: { trigger: ".heat", start: "top 85%" },
        });
      });
    },
    { scope: ref, dependencies: [data] },
  );

  return (
    <section ref={ref} id="activity" className="section activity">
      <div className="wrap">
        <h2>GitHub activity</h2>
        <p className="heat-total">
          {data ? `${data.total.lastYear} contributions in the last year` : failed ? "The activity graph could not load right now." : "Loading contributions…"}
        </p>
        {failed ? null : (
          <div className="heat">
            <div className="heat-days" aria-hidden="true">
              {["", "Mon", "", "Wed", "", "Fri", ""].map((name, i) => <span key={i}>{name}</span>)}
            </div>
            <div className="heat-scroll" ref={scroller}>
            <div className="heat-inner" style={{ "--weeks": weeks }}>
              <div className="heat-months" aria-hidden="true">
                {data ? monthLabels(days, offset).map((m) => <span key={m.column} style={{ gridColumnStart: m.column }}>{m.name}</span>) : null}
              </div>
              <div className="heat-cells" role="img" aria-label={data ? `${data.total.lastYear} GitHub contributions in the last year` : "Loading GitHub contributions"}>
                {days.map((d, i) => (
                  <i
                    key={d.date}
                    data-level={d.level}
                    style={i === 0 && offset ? { gridRowStart: offset + 1 } : undefined}
                    title={data ? `${d.count} on ${format(d.date, { day: "numeric", month: "short", year: "numeric" })}` : undefined}
                  />
                ))}
              </div>
            </div>
            </div>
          </div>
        )}
        <p className="heat-foot">
          <a href={personal.github} target="_blank" rel="noreferrer">See @{USER} on GitHub</a>
          <span className="heat-legend" aria-hidden="true">Less {[0, 1, 2, 3, 4].map((l) => <i key={l} data-level={l} />)} More</span>
        </p>
      </div>
    </section>
  );
}
