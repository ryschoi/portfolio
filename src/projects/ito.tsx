import { ReactNode, useEffect, useRef, useState } from "react";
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

// The ito case study.
//   Why? → How it works (the app as it is today)
//   → three turns: the goal stays the same, the form it takes changes, and each turn shows
//     what I tried, what I learned and what I decided
//   → How I built it (designing in code with Claude).
// Text and recordings come from the process book (digital_journal/process-book). Recordings
// live in /images/work/ito/process/. ____ marks text still to write.

const P = "/images/work/ito/process";

// A light gray box holding one or more phones, with a caption underneath.
function PhoneBox({ phones, caption }: { phones: (PhoneMedia & { label?: string })[]; caption?: string }) {
  return (
    <div className="flex flex-col">
      <div className="round img-bg w-full flex flex-wrap justify-center gap-x-[6%] gap-y-[2rem] px-[1.5rem] py-[2.5rem] md:py-[3rem]">
        {phones.map((phone, i) => (
          <figure key={i} className="flex flex-col items-center gap-[0.75rem] w-[42%] max-w-[15rem] m-0">
            <IPhone {...phone} className="w-full" />
            {phone.label && <figcaption className="sp gray text-center">{phone.label}</figcaption>}
          </figure>
        ))}
      </div>
      {caption && <p className="sp gray mt-[0.6rem]">{caption}</p>}
    </div>
  );
}

// ─── How it works ────────────────────────────────────────────────────────────────────────

// One recording per step of using the app, captioned.
const steps: (PhoneMedia & { title: string; text: string })[] = [
  {
    title: "Create entries",
    text: "Entries can include text, songs, and photos.",
    src: `${P}/p-batch-posting.mp4`,
  },
  {
    title: "Add posts to collections",
    text: "Collections organize posts into specific memories.",
    src: `${P}/premade.jpg`,
  },
  {
    title: "“Play” a collection",
    text: "Play back a collection memory.",
    src: "/images/work/ito/collection-playback.mp4",
    poster: "/images/work/ito/collection-playback-poster.jpg",
  },
  {
    title: "Or, just browse",
    text: "Browse posts on the Posts page with loose filters and the feed.",
    src: "/images/work/ito/posts-scroll.mp4",
    poster: "/images/work/ito/posts-scroll-poster.jpg",
  },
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
                poster={step.poster}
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

// ─── The three turns ─────────────────────────────────────────────────────────────────────

// One moment in a turn, dated like the process book.
//   tried   — something built and lived with
//   cut     — tried, then taken out
//   learned — what made me change course; shown as a pull quote
//   kept    — the decision that carried forward
type Beat = {
  kind: "tried" | "cut" | "learned" | "kept";
  date: string;
  title: string;
  text: string;
  source?: string; // for a "learned" quote: where it came from
  phones?: (PhoneMedia & { label?: string })[];
  image?: { src: string; alt: string; caption?: string };
  caption?: string;
};

type Turn = {
  id: string;
  number: string;
  dates: string;
  title: string;
  question: string; // the question I was answering at the time
  from: string; // the form the goal had going in…
  to: string; // …and coming out
  beats: Beat[];
};

const turns: Turn[] = [
  {
    id: "turn-1",
    number: "01",
    dates: "Oct 16 – Oct 24",
    title: "From days to posts",
    question: "What is the smallest thing you keep?",
    from: "a canvas you fill in for each day",
    to: "a post for each thing, whenever it happens",
    beats: [
      {
        kind: "tried",
        date: "Oct 16 – 20",
        title: "A canvas for each day",
        text: "In the first version, each day was a board you filled with widget-like objects: songs, photos, notes, stamps and captions. It was meant to give a raw canvas to creatively capture a day.",
        image: {
          src: `${P}/v1-canvas-examples.jpg`,
          alt: "Two phones showing day canvases with a photo, a stamp, a note and a song",
          caption: "Day canvases, designed in Figma",
        },
        phones: [{ src: `${P}/v1-edit-mode.jpg`, label: "…and built, in edit mode" }],
      },
      {
        kind: "learned",
        date: "Oct 20",
        title: "It made each day feel like a design task I had to repeat daily.",
        text: "Using it every day, the canvas became the cost of recording a day instead of the place to make it my own.",
        source: "From using v1 myself",
      },
      {
        kind: "kept",
        date: "Oct 24",
        title: "Posts become the smallest unit",
        text: "Instead of everything from a day being added to that day's canvas, each post stands on its own. There's no pressure to curate a canvas that captures a day accurately and beautifully, and the focus shifts from whole days to single memories.",
        phones: [{ src: `${P}/v2-feed.jpg`, label: "The feed of posts" }],
      },
    ],
  },
  {
    id: "turn-2",
    number: "02",
    dates: "Oct 26 – Dec 14",
    title: "From a journal to a memory archive",
    question: "What is an experience with a memory, and how can we recreate it digitally?",
    from: "a journal you scroll back through",
    to: "memories you can play back",
    beats: [
      {
        kind: "tried",
        date: "Nov 1 – 17",
        title: "Songs that come with the moment",
        text: "Instead of pasting in Spotify links, the app connects to Spotify and sees what you're listening to, so the song playing can be added with one tap, and attached straight to a photo.",
        phones: [{ src: `${P}/m-now-playing.jpg` }],
      },
      {
        kind: "tried",
        date: "Nov 4 – 9",
        title: "Collections",
        text: "Name a group of posts. Each collection opens on its photos scattered on a map, with its songs and notes in a sheet underneath.",
        phones: [
          { src: `${P}/v2-collection-map.jpg`, label: "Its photos" },
          { src: `${P}/v2-collection-sheet.jpg`, label: "Its songs and notes" },
        ],
      },
      {
        kind: "learned",
        date: "Nov 16",
        title: "Digital journal, more like “memory archive.” Need a way to recall, or replay, a memory.",
        text: "My professor pushed me to find what set ito apart from other journaling apps: not how you record things, but how you remember them.",
        source: "Notes from my meeting with Professor Bolor Amgalan",
      },
      {
        kind: "kept",
        date: "Nov 22 – Dec 14",
        title: "Playing back a collection",
        text: "A collection plays like a memory comes back: the map moves from post to post on its own. The first version stepped through them in place; by mid-December it played the collection's songs as it went.",
        phones: [
          { src: `${P}/r2-step-in-place.mp4`, label: "Nov 22: first playback" },
          { src: `${P}/r3-playback-sound.mp4`, label: "Dec 14: with its songs", sound: true },
        ],
        caption:
          "Posts are made for quantity and brevity; collections are where the quality lives.",
      },
    ],
  },
  {
    id: "turn-3",
    number: "03",
    dates: "Oct 26 – Dec 14",
    title: "Finding the way to look back",
    question: "How do you skim months of posts in a few seconds?",
    from: "a page for each kind of post",
    to: "one map of everything, with loose filters",
    beats: [
      {
        kind: "tried",
        date: "Oct 26",
        title: "A photo map and a stack of albums",
        text: "Two other ways to look back besides the feed: photos scattered at random, and every song as a stack of album covers.",
        phones: [
          { src: `${P}/v2-photos.jpg`, label: "Photos" },
          { src: `${P}/v2-album-stack.jpg`, label: "Songs" },
        ],
      },
      {
        kind: "cut",
        date: "Nov 16 – 21",
        title: "Color filters and a second column",
        text: "Filtering the map by color didn't change how the photos felt to look back on. A second column for each post's song and note left too much of the screen empty. Both came out.",
        phones: [
          { src: `${P}/hidden-color-filters.mp4`, label: "Color filters" },
          { src: `${P}/hidden-dual-column.mp4`, label: "Dual column feed" },
        ],
      },
      {
        kind: "tried",
        date: "Nov 30 – Dec 2",
        title: "Three ways to skim",
        text: "I wanted to nail quickly looking through past posts, so I built three: a single-column feed that bulges toward the center, a dense map with a lens that enlarges posts under your finger, and a small grid that enlarges single photos and opens into a feed when you pinch out.",
        phones: [
          { src: `${P}/l-dots.mp4`, label: "Curved feed" },
          { src: `${P}/l-lens.mp4`, label: "Map with a lens" },
          { src: `${P}/l-grid.mp4`, label: "Grid with selective zoom" },
        ],
      },
      {
        kind: "kept",
        date: "Dec 14",
        title: "Back to the map",
        text: "The map was still the fastest way to skim. It now holds every kind of post, and filters by post type and time of day narrow it down without making you search.",
        phones: [
          { src: `${P}/l-map-final.mp4`, label: "The Posts map" },
          { src: `${P}/l-filters.mp4`, label: "Filters" },
        ],
      },
      {
        kind: "kept",
        date: "Dec 14",
        title: "A feed that plays",
        text: "Sound came out of the collections and into the feed: scrolling past a post plays its song.",
        phones: [{ src: `${P}/r4-feed-sound.mp4`, sound: true }],
      },
    ],
  },
];

const kindLabel: Record<Beat["kind"], string> = {
  tried: "Tried",
  cut: "Cut",
  learned: "Learned",
  kept: "Kept",
};

// Adds `on` once an element has come on screen, for one-time reveals.
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

// The opener of a turn: the goal stays, the old form is struck through and the new one
// written in as it comes on screen.
function TurnOpener({ turn }: { turn: Turn }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  const motion = "transition-all duration-700 ease-out motion-reduce:transition-none";
  return (
    <div ref={ref} className="w-slim min-h-[70vh] flex flex-col justify-center gap-[2rem]">
      <p className="gray font-normal">
        Turn {turn.number} · {turn.dates}
      </p>
      <h2 className="!text-[2.4rem] md:!text-[3.2rem] !leading-[1.1]">{turn.title}</h2>
      <div className="flex flex-col gap-[0.4rem]">
        <p className="sp gray">A home for the things we keep record of, as</p>
        <p className="relative w-fit text-[1.25rem] dark-gray">
          {turn.from}
          <span
            className={`absolute left-0 top-1/2 h-[2px] bg-current ${motion}`}
            style={{ width: seen ? "100%" : "0%" }}
          />
        </p>
        <p
          className={`text-[1.25rem] ${motion} delay-500`}
          style={{ opacity: seen ? 1 : 0, transform: seen ? "none" : "translateY(0.5rem)" }}
        >
          {turn.to}
        </p>
      </div>
      <p className="dark-gray italic">“{turn.question}”</p>
    </div>
  );
}

function BeatView({ beat }: { beat: Beat }) {
  const tag = (
    <span
      className={`sp w-fit px-[0.6rem] py-[0.1rem] rounded-full border ${beat.kind === "kept" ? "border-[var(--text)]" : "border-[var(--color-gray-stroke)] gray"}`}
    >
      {kindLabel[beat.kind]}
    </span>
  );

  if (beat.kind === "learned") {
    return (
      <div className="w-slim flex flex-col gap-[1rem] py-[3rem]">
        <div className="flex items-center gap-[0.75rem]">
          {tag}
          <span className="sp gray">{beat.date}</span>
        </div>
        <blockquote className="m-0 text-[1.6rem] md:text-[2rem] leading-[1.25]">“{beat.title}”</blockquote>
        {beat.source && <p className="sp gray">— {beat.source}</p>}
        <p className="dark-gray">{beat.text}</p>
      </div>
    );
  }

  return (
    <div className="w-slim flex flex-col gap-[1rem]">
      <div className="flex items-center gap-[0.75rem]">
        {tag}
        <span className="sp gray">{beat.date}</span>
      </div>
      <div className="flex flex-col gap-[0.25rem]">
        <h3>{beat.title}</h3>
        <p className="dark-gray">{beat.text}</p>
      </div>
      {beat.image && (
        <figure className="m-0 flex flex-col">
          <img src={beat.image.src} alt={beat.image.alt} className="round w-full" loading="lazy" />
          {beat.image.caption && <figcaption className="sp gray mt-[0.6rem]">{beat.image.caption}</figcaption>}
        </figure>
      )}
      {beat.phones && <PhoneBox phones={beat.phones} caption={beat.caption} />}
    </div>
  );
}

function TurnSection({ turn, after }: { turn: Turn; after?: ReactNode }) {
  return (
    <div id={turn.id} className="section !gap-[4rem]">
      <TurnOpener turn={turn} />
      {turn.beats.map((beat) => (
        <BeatView key={beat.title} beat={beat} />
      ))}
      {after}
    </div>
  );
}

// ─── How I built it ──────────────────────────────────────────────────────────────────────

const buildPoints: { title: string; text: string }[] = [
  {
    title: "Specs instead of mockups",
    text: "Most screens never existed in Figma. I wrote what the app should do and feel like in a product spec, and Claude built from it. The spec still holds the reasoning behind the first turn: “every day starts as a blank canvas, and building it is a design task repeated daily.” ____",
  },
  {
    title: "A real app from week one",
    text: "Every turn above came from living with a working build on my phone: the canvas only felt like a chore once I had to fill one in every day, and sound only mattered once I heard it. A static prototype wouldn't have shown me either. ____",
  },
  {
    title: "Cheap to try, cheap to cut",
    text: "Building a version took hours, not weeks, so I could try three ways to skim posts between Nov 30 and Dec 2 and keep none of them, and cut color filters and the second column without regret. ____",
  },
  {
    title: "Where I still used Figma",
    text: "The deck, the moodboard, the first day canvases and the widget sheet. ____",
  },
];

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
    ...turns.map((t) => ({ id: t.id, header: t.title, description: t.title })),
    {
      id: "how-i-built-it",
      header: "How I built it",
      description: "Designed in code, with Claude",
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
            Notes for journal entries, Photos for people and food, Spotify for songs: we keep
            pieces of our days in a dozen apps, and none of them were made for looking back.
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

        {/* BRIDGE into the turns */}
        <div className="w-slim flex flex-col gap-[1rem]">
          <h2>It didn't start out this way.</h2>
          <p className="dark-gray">
            The goal never changed: a home for the things we keep record of. What that home looked
            like changed three times, each time because using it showed me something the last
            version got wrong.
          </p>
        </div>

        {/* TURN 1 */}
        <TurnSection turn={turns[0]} />

        {/* TURN 2, with the Dec 7 detour after it */}
        <TurnSection
          turn={turns[1]}
          after={
            <div className="w-slim round img-bg flex flex-col gap-[1rem] p-[1.5rem] md:p-[2rem]">
              <p className="sp gray">A detour · Dec 7</p>
              <h3>The day everything disappeared</h3>
              <p className="dark-gray">
                I opened the app and every entry was gone. I still don't know why, but I used it
                to redo onboarding: now you can pick many photos at once and post them together or
                one post each, dated by when you posted or when the photo was taken.
              </p>
              <div className="flex justify-center py-[1rem]">
                <IPhone src={`${P}/p-batch-posting.mp4`} className="w-[42%] max-w-[13rem]" />
              </div>
            </div>
          }
        />

        {/* TURN 3 */}
        <TurnSection turn={turns[2]} />

        {/* HOW I BUILT IT */}
        <div id="how-i-built-it" className="section">
          <SectionHeader
            title={section("how-i-built-it").header}
            description={section("how-i-built-it").description}
          />
          <p className="dark-gray w-slim mt-[-1.5rem]">
            Every line of ito was written with Claude Code, and most of its design happened on my
            phone instead of in Figma. ____
          </p>
          <div className="w-slim grid grid-cols-1 md:grid-cols-2 gap-[1rem]">
            {buildPoints.map((b) => (
              <div key={b.title} className="round img-bg p-[1.5rem] flex flex-col gap-[0.5rem]">
                <h3>{b.title}</h3>
                <p className="dark-gray">{b.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CLOSING */}
        <div className="w-slim flex flex-col items-center gap-[1.5rem] text-center">
          <IPhone src={`${P}/p-loading.mp4`} className="w-[10rem]" />
          <p className="dark-gray">
            The loading animation draws the logo in the direction a timeline moves. ____
          </p>
        </div>
      </div>
    </div>
  );
}
