import { useRef, useState } from "react";
import { personal } from "../constants/portfolio";
import { sendContactMessage } from "../services/email";
import { gsap, useGSAP, SplitText, MOTION, scrollToId } from "../lib/motion";
import { Signature } from "./ui/Signature";
import { confetti } from "../lib/confetti";
import { Magnetic } from "./ui/Magnetic";
import { Lamp, Meteors } from "./ui/Effects";

const empty = { name: "", email: "", subject: "", message: "" };
const notes = {
  success: "Message sent. I will reply by email.",
  fallback: "Your email app should now be open with the message ready to send.",
  error: `The message was not sent. Email ${personal.email} instead.`,
};

export function Contact() {
  const ref = useRef(null);
  const [values, setValues] = useState(empty);
  const [status, setStatus] = useState("idle");
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const split = SplitText.create(".contact h2", { type: "words,chars", mask: "chars" });
        // the page above lifts like a curtain and uncovers this section
        gsap.fromTo(
          ".contact > .wrap",
          { y: () => -window.innerHeight * 0.35 },
          { y: 0, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true } },
        );
        gsap.from(split.chars, { yPercent: 110, stagger: 0.02, scrollTrigger: { trigger: ".contact h2", start: "top 85%" } });
      });
    },
    { scope: ref },
  );

  const change = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const result = await sendContactMessage(values);
      setStatus(result.fallback ? "fallback" : "success");
      if (!result.fallback) {
        setValues(empty);
        confetti(ref.current.querySelector("button[type=submit]"));
      }
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(personal.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${personal.email}`;
    }
  };

  const field = (name, label, props = {}) => (
    <label className="field">
      <span>{label}</span>
      {name === "message" ? (
        <textarea name={name} value={values[name]} onChange={change} rows={4} required />
      ) : (
        <input name={name} value={values[name]} onChange={change} required {...props} />
      )}
    </label>
  );

  return (
    <section ref={ref} id="contact" className="contact">
      <Lamp />
      <Meteors />
      <div className="wrap">
        <h2>Let’s build something</h2>
        <div className="contact-grid">
          <div className="contact-info">
            <p>Hiring for Java or React, or have a product in mind? Write to me.</p>
            <button type="button" className="contact-mail" onClick={copy}>
              {personal.email}
              <small aria-live="polite">{copied ? "Copied" : "Click to copy"}</small>
            </button>
            <a href={`tel:${personal.phone.replaceAll("-", "")}`}>{personal.phone}</a>
            <p>{personal.location}</p>
          </div>
          <form onSubmit={submit}>
            {field("name", "Your name", { autoComplete: "name" })}
            {field("email", "Your email", { type: "email", autoComplete: "email" })}
            {field("subject", "Subject")}
            {field("message", "Message")}
            <Magnetic>
              <button type="submit" className="btn btn-solid" disabled={status === "loading"}>
                {status === "loading" ? "Sending…" : "Send message"}
              </button>
            </Magnetic>
            <p className="form-note" role="status">{notes[status]}</p>
          </form>
        </div>
        <Signature />
        <footer>
          <a href={personal.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={personal.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <button type="button" onClick={() => scrollToId("home")}>Back to top</button>
          <span>© {new Date().getFullYear()} {personal.name}</span>
        </footer>
      </div>
    </section>
  );
}
