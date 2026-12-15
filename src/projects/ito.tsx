import { useEffect, useRef, useState } from "react";
import "./projects.css";
import { projects } from "../database";
import ProjectHeader from "../components/project-header";
import { Project } from "./project";
import SectionHeader from "../components/section-header";
import { section } from "./section";
import FloatingNav from "../components/floating-nav";
import ItoWhy from "../components/ito-why";
import ItoHome from "../components/ito-home";
import IPhone, { PhoneMedia } from "../components/iphone";

// Skeleton of the ito case study, following the order of the capstone deck:
// Why? → how it works → design highlights → past explorations.
// Screen recordings will change, so every phone is a placeholder: give an entry a `src`
// (a .mov/.mp4 or an image, under /images/work/ito/) and it shows on the
// phone's screen.

// A light gray box holding one or more phones, with a caption underneath.
function PhoneBox({ phones, caption }: { phones: PhoneMedia[]; caption?: string }) {
  return (
    <div className="flex flex-col">
      <div className="round img-bg w-full flex justify-center gap-[6%] px-[1.5rem] py-[2.5rem] md:py-[3rem]">
        {phones.map((phone, i) => (
          <IPhone key={i} {...phone} className="w-[42%] max-w-[15rem]" />
        ))}
      </div>
      {caption && <p className="sp gray mt-[0.6rem]">{caption}</p>}
    </div>
  );
}

// Slides 7–8: one recording that walks through the app, captioned step by step.
const steps: (PhoneMedia & { title: string; text: string })[] = [
  {
    title: "Create entries",
    text: "Entries can include text, songs, and photos.",
  },
  {
    title: "Add posts to collections",
    text: "Collections organize posts into specific memories.",
  },
  {
    title: "“Play” a collection",
    text: "Play back a collection memory.",
  },
  {
    title: "Or, just browse",
    text: "Browse posts on the Posts page with loose filters and the feed.",
  },
];

// Slides 10–12
const highlights: { title: string; text: string; phones: PhoneMedia[]; caption: string }[] = [
  {
    title: "Quality vs quantity",
    text: "Posts is designed for brevity; Collections are designed for quality.",
    phones: [{}, {}],
    caption: "Posts (left) and Collections (right)",
  },
  {
    title: "Filtered posts",
    text: "Filter by types of posts and times of day.",
    phones: [{}],
    caption: "Post filters",
  },
  {
    title: "Songs page",
    text: "Physical album resemblance.",
    phones: [{}],
    caption: "Songs page",
  },
];

// Slides 15–17. `text` is the one-sentence description shown beside each phone.
const explorations: (PhoneMedia & { title: string; text: string })[] = [
  { title: "Current song chip", text: "____________." },
  { title: "Color filters", text: "____________." },
  { title: "Posts grid → timeline", text: "____________." },
];

// The section pins for a while: the phone and the text stay put on screen, and scrolling
// steps through the walkthrough, swapping the recording and the caption in place.
//
// Idea for later: when a step's recording hasn't finished by the time the reader scrolls
// to the next step, speed it up with the scroll so it reaches its end as the next caption
// comes in.
function HowItWorks() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      setActive(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Clicking a progress bar scrolls to the start of that step's stretch (a little past it,
  // so rounding can't land on the step before).
  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: top + (travel * (i + 0.05)) / steps.length,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // Swaps fade in place; with reduced motion they just switch.
  const fade = (on: boolean) =>
    `transition-opacity duration-500 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0 pointer-events-none"}`;

  return (
    // One screen of scrolling per step.
    <div ref={trackRef} className="mod-mid-w relative" style={{ height: `${steps.length * 100}vh` }}>
      <div className="sticky top-0 h-screen flex flex-col lg:flex-row items-center justify-center gap-[1.5rem] lg:gap-[4rem] py-[4.5rem] lg:py-[10vh]">
        {/* Phone: every step's recording stacked in one spot; only the active one shows. */}
        <div className="round img-bg w-full lg:w-1/2 flex-1 lg:flex-none lg:h-full min-h-0 grid place-items-center py-[1.5rem]">
          <div className="relative h-full aspect-[1260/2576]">
            {steps.map((step, i) => (
              <IPhone
                key={i}
                src={step.src}
                alt={step.alt}
                className={`!absolute inset-0 h-full ${fade(i === active)}`}
              />
            ))}
          </div>
        </div>

        {/* Text: all the captions stacked in one grid cell so the block keeps the height of
            the longest, and the active one fades in where the last one was. */}
        <div className="w-full lg:w-1/2 flex flex-col gap-[0.4rem]">
          {/* Progress bars, each a button to jump to its step. The button is taller than
              the 3px bar so it's easy to hit. */}
          <div className="flex gap-[0.4rem]">
            {steps.map((step, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Step ${i + 1}: ${step.title}`}
                aria-current={i === active ? "step" : undefined}
                className="group flex-1 py-[0.6rem] cursor-pointer"
              >
                <span
                  className={`block h-[3px] rounded-full transition-colors duration-300 ${i <= active ? "bg-[var(--text)]" : "bg-[var(--color-gray-stroke)] group-hover:bg-[var(--light-gray)]"}`}
                />
              </button>
            ))}
          </div>
          <div className="grid">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className={`[grid-area:1/1] flex flex-col gap-[0.5rem] ${fade(i === active)}`}
                aria-hidden={i !== active}
              >
                <h3>{step.title}</h3>
                <p className="dark-gray">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Ito() {
  const thisProject = projects.find((p) => p.path === "/ito");
  const sections: section[] = [
    {
      id: "why",
      header: "Why?",
      description: "The things we digitally keep record of are scattered across a dozen apps.",
    },
    {
      id: "how-it-works",
      header: "How it works",
      description: "Posts, collections, and songs",
    },
    {
      id: "highlights",
      header: "Design highlights",
      description: "Design highlights",
    },
    {
      id: "explorations",
      header: "Past explorations",
      description:
        "With the three data formats, what representations would afford meaningful memory recollection?",
    },
  ];

  const section = (id: string) => sections.find((s) => s.id === id)!;

  return (
    <div className="project-content">
      {/* Same art as the home page card. */}
      <ProjectHeader project={thisProject as Project} sections={sections} hero={<ItoHome />} />
      <FloatingNav sections={sections} />
      <div className="project-content-rest">
        {/* WHY */}
        <div id="why" className="section">
          <SectionHeader title={section("why").header} description={section("why").description} />
          <p className="dark-gray w-slim mt-[-1.5rem]">
            Photos, notes, songs, places, workouts, the weather: ____________.
          </p>
          {/* Deck slides 3–6, played by scrolling. */}
          <div className="med-w">
            <ItoWhy />
          </div>
          <div className="w-slim flex flex-col gap-[1rem]">
            <h2>ito is an uncurated digital archive of your memories.</h2>
            <p className="dark-gray">
              The name comes from be’ito, Hebrew for “in its time.” ____________.
            </p>
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div id="how-it-works" className="section">
          <SectionHeader
            title={section("how-it-works").header}
            description={section("how-it-works").description}
          />
          <HowItWorks />
        </div>

        {/* DESIGN HIGHLIGHTS */}
        <div id="highlights" className="section">
          <SectionHeader description={section("highlights").description} />
          <div className="w-slim flex flex-col gap-[4rem] mt-[-1rem]">
            {highlights.map((h) => (
              <div key={h.title} className="flex flex-col gap-[1rem]">
                <div className="flex flex-col gap-[0.25rem]">
                  <h3>{h.title}</h3>
                  <p className="dark-gray">{h.text}</p>
                </div>
                <PhoneBox phones={h.phones} caption={h.caption} />
              </div>
            ))}
          </div>
        </div>

        {/* PAST EXPLORATIONS: one row each, the phone on the left and its title and
            one-sentence description beside it; stacked on small screens. */}
        <div id="explorations" className="section">
          <SectionHeader
            title={section("explorations").header}
            description={section("explorations").description}
          />
          <div className="w-slim flex flex-col gap-[1rem] mt-[-0.5rem]">
            {explorations.map((e) => (
              <div
                key={e.title}
                className="grid grid-cols-1 sm:grid-cols-[15rem_1fr] gap-x-[2rem] gap-y-[1rem] items-center"
              >
                <div className="round img-bg grid place-items-center py-[2rem]">
                  <IPhone src={e.src} alt={e.alt} className="w-[9rem]" />
                </div>
                <div className="flex flex-col gap-[0.25rem]">
                  <h3>{e.title}</h3>
                  <p className="dark-gray">{e.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
