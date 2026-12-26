import { PaperPlane } from "./components/ui/PaperPlane";
import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Lenis from "lenis";
import { gsap, ScrollTrigger, setLenis } from "./lib/motion";
import { Seo } from "./components/seo/Seo";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";
import { Cursor } from "./components/ui/Cursor";
import { ThemeDock } from "./components/ui/ThemeDock";
import { Playful } from "./components/ui/Playful";
import { Nav } from "./components/Nav";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

export default function App() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <ErrorBoundary>
      <Seo />
      <Cursor />
      <PaperPlane />
      <Playful />
      <Nav />
      <ThemeDock />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  );
}
