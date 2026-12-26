import { Loader } from "../components/Loader";
import { Hero } from "../components/Hero";
import { Statement } from "../components/Statement";
import { Lifecycle } from "../components/Lifecycle";
import { Work } from "../components/Work";
import { Journey } from "../components/Journey";
import { Marquee } from "../components/Marquee";
import { Contact } from "../components/Contact";

export function Home() {
  return (
    <>
      <Loader />
      <main>
        <Hero />
        <Statement />
        <Lifecycle />
        <Work />
        <Journey />
        <Marquee />
        <Contact />
      </main>
    </>
  );
}
