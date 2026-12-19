import { ReactNode, useEffect, useRef, useState } from "react";
import "./projects.css";
import { projects } from "../database";
import ProjectHeader from "../components/project-header";
import { Project } from "./project";
import SectionHeader from "../components/section-header";
import { section } from "./section";
import ProgressRail from "../components/progress-rail";
import ItoWhy from "../components/ito-why";
import ItoHome from "../components/ito-home";
import IPhone, { PhoneMedia } from "../components/iphone";
import CrossfadePauseButton from "../components/crossfade-pause-button";

// The ito case study.
//   Why? → How it works (the app as it is today)
//   → three turns: the goal stays the same, the form it takes changes, and each turn shows
//     what I tried, what I learned and what I decided
//   → How I built it (designing in code with Claude).
// Text and recordings come from the process book (digital_journal/process-book). Recordings
// live in /images/work/ito/process/.

const P = "/images/work/ito/process";

// A light gray box holding one or more phones, with a caption underneath.
function PhoneBox({
  phones,
  caption,
}: {
  phones: (PhoneMedia & { label?: string })[];
  caption?: string;
}) {
  // Every phone is the page's one phone height (.ito-phone), so a row of them can be wider
  // than the text column. The box is at least as wide as the text and grows to fit its row,
  // breaking out of the column (centred) up to the width of the project header's image box,
  // and wraps past that. 100cqw is that width: the page body (.project-content-rest) is a
  // size container and is exactly as wide as the header box.
  const wide = "100cqw";
  return (
    <div
      className="flex flex-col items-center"
      style={{ width: wide, marginLeft: `calc((100% - ${wide}) / 2)` }}
    >
      {/* Three or more phones: the box is as wide as the header's image box. Fewer: it fits its
          phones, at least as wide as the text. */}
      <div
        className={`flex flex-col ${phones.length >= 3 ? "w-full" : "w-fit max-w-full min-w-[min(100%,41rem)]"}`}
      >
        <div className="round img-bg w-full flex flex-wrap justify-center gap-x-[1.5rem] gap-y-[2rem] px-[1.5rem] py-[2.5rem] md:py-[3rem]">
          {phones.map((phone, i) => (
            <figure key={i} className="flex flex-col m-0">
              <IPhone {...phone} className="ito-phone" />
              {/* Same caption style as under the image boxes ("A canvas for each day"),
                  centred under the phone and a little further below it (1rem). */}
              {phone.label && (
                <figcaption className="sp gray mt-[1.5rem] text-center">
                  {phone.label}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
        {caption && <p className="sp gray mt-[0.6rem]">{caption}</p>}
      </div>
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
  const phonesRef = useRef<HTMLDivElement>(null);
  const fillsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // The bars fill like a story's: steps before the active one are full, steps after it are
  // empty, and the active one fills with its recording's playhead, so it shows how much is
  // left. The recording loops, and the bar loops with it. A step showing a still image has
  // nothing to time, so its bar is full. Entering a step starts its recording from the top.
  useEffect(() => {
    const video =
      phonesRef.current?.children[active]?.querySelector("video") ?? null;
    if (video) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
    let frame = 0;
    const tick = () => {
      fillsRef.current.forEach((fill, i) => {
        if (!fill) return;
        let f = i < active ? 1 : 0;
        // Empty until the recording has loaded enough to know its length.
        if (i === active)
          f = video
            ? video.duration
              ? video.currentTime / video.duration
              : 0
            : 1;
        fill.style.transform = `scaleX(${f})`;
      });
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [active]);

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
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: top + (travel * (i + 0.05)) / steps.length,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // Swaps fade in place; with reduced motion they just switch.
  const fade = (on: boolean) =>
    `transition-opacity duration-500 motion-reduce:transition-none ${on ? "opacity-100" : "opacity-0 pointer-events-none"}`;

  return (
    // One screen of scrolling per step. Pulled up by the pinned block's top padding, so
    // before it pins the phone sits just under the section header instead of a padding away.
    <div
      ref={trackRef}
      className="mod-mid-w relative -mt-[4.5rem] lg:-mt-[10vh]"
      style={{ height: `${steps.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen flex flex-col lg:flex-row items-center justify-center gap-[1.5rem] lg:gap-[4rem] py-[4.5rem] lg:py-[10vh]">
        {/* Phone: every step's recording stacked in one spot; only the active one shows. */}
        <div className="round img-bg w-full lg:w-1/2 flex-1 lg:flex-none lg:h-full min-h-0 grid place-items-center py-[1.5rem]">
          <div
            ref={phonesRef}
            className="relative aspect-[1260/2576] ito-phone"
          >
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
                {/* Track, and the fill drawn over it (scaled from the left by the effect above) */}
                <span className="relative block h-[3px] rounded-full overflow-hidden bg-[var(--color-gray-stroke)] group-hover:bg-[var(--light-gray)] transition-colors duration-300">
                  <span
                    ref={(el) => {
                      fillsRef.current[i] = el;
                    }}
                    className="absolute inset-0 bg-[var(--text)] origin-left"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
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

// One moment in a turn.
//   tried   — something built and lived with
//   cut     — tried, then taken out
//   learned — what made me change course; shown as a pull quote
//   kept    — the decision that carried forward
type Beat = {
  kind: "tried" | "cut" | "learned" | "kept";
  title: string;
  text: string;
  source?: string; // for a "learned" quote: where it came from
  phones?: (PhoneMedia & { label?: string })[];
  image?: { src: string; alt: string; caption?: string };
  caption?: string;
};

type Turn = {
  id: string;
  title: string;
  intro?: string; // a paragraph under the header, before the beats
  beats: Beat[];
};

const turns: Turn[] = [
  {
    id: "turn-1",
    title: "From capturing entire days to individual moments",
    // Written out as its own body (TurnOneBody) instead of beats.
    beats: [],
  },
  {
    id: "turn-2",
    title: "Introducing Collections: building out the memory narrative",
    beats: [
      {
        kind: "tried",
        title: "Collections",
        text: "Name a group of posts. Each collection opens on its photos scattered on a map, with its songs and notes in a sheet underneath.",
        phones: [
          { src: `${P}/v2-collection-map.jpg`, label: "Its photos" },
          { src: `${P}/v2-collection-sheet.jpg`, label: "Its songs and notes" },
        ],
      },
      {
        kind: "learned",
        title:
          "Digital journal, more like “memory archive.” Need a way to recall, or replay, a memory.",
        text: "My professor pushed me to find what set ito apart from other journaling apps: not how you record things, but how you remember them.",
        source: "Notes from my meeting with Professor Bolor Amgalan",
      },
      {
        kind: "kept",
        title: "Playing back a collection",
        text: "A collection plays like a memory comes back: the map moves from post to post on its own. The first version stepped through them in place; later it played the collection's songs as it went.",
        phones: [
          { src: `${P}/r2-step-in-place.mp4`, label: "First playback" },
          {
            src: `${P}/r3-playback-sound.mp4`,
            label: "With its songs",
            sound: true,
          },
        ],
        caption:
          "Posts are made for quantity and brevity; collections are where the quality lives.",
      },
    ],
  },
  {
    id: "turn-3",
    title: "Finding the way to look back",
    beats: [
      // Out for now: "Color filters and a second column". Uncomment to bring it back.
      // {
      //   kind: "cut",
      //   title: "Color filters and a second column",
      //   text: "Filtering the map by color didn't change how the photos felt to look back on. A second column for each post's song and note left too much of the screen empty. Both came out.",
      //   phones: [
      //     { src: `${P}/hidden-color-filters.mp4`, label: "Color filters" },
      //     { src: `${P}/hidden-dual-column.mp4`, label: "Dual column feed" },
      //   ],
      // },
      {
        kind: "tried",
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
        title: "Back to the map",
        text: "The map was still the fastest way to skim. It now holds every kind of post, and filters by post type and time of day narrow it down without making you search.",
        phones: [
          { src: `${P}/l-map-final.mp4`, label: "The Posts map" },
          { src: `${P}/l-filters.mp4`, label: "Filters" },
        ],
      },
      {
        kind: "kept",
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
        <div className="flex items-center gap-[0.75rem]">{tag}</div>
        <blockquote className="m-0 text-[1.6rem] md:text-[2rem] leading-[1.25]">
          “{beat.title}”
        </blockquote>
        {beat.source && <p className="sp gray">— {beat.source}</p>}
        <p className="dark-gray">{beat.text}</p>
      </div>
    );
  }

  return (
    <div className="w-slim flex flex-col gap-[1rem]">
      <div className="flex items-center gap-[0.75rem]">{tag}</div>
      <div className="flex flex-col gap-[0.25rem]">
        <h3>{beat.title}</h3>
        <p className="dark-gray">{beat.text}</p>
      </div>
      {beat.image && (
        <figure className="m-0 flex flex-col">
          <img
            src={beat.image.src}
            alt={beat.image.alt}
            className="round w-full"
            loading="lazy"
          />
          {beat.image.caption && (
            <figcaption className="sp gray mt-[0.6rem]">
              {beat.image.caption}
            </figcaption>
          )}
        </figure>
      )}
      {beat.phones && <PhoneBox phones={beat.phones} caption={beat.caption} />}
    </div>
  );
}

// A turn told as plain text and images (like Cooper's sections) instead of beats:
// text, the canvases and the feed side by side, then text.
function TurnOneBody() {
  const [paused, setPaused] = useState(false);
  // The two day canvases (Figma "Canvas examples" frame), taking turns in one phone.
  const canvases = [
    {
      src: `${P}/v1-canvas-1.jpg`,
      alt: "A day canvas: a photo of a paper lamp with a caption, a stamp, a note and a song",
    },
    {
      src: `${P}/v1-canvas-2.jpg`,
      alt: "A day canvas: two photos, a note, a song and a stamp",
    },
  ];
  return (
    // Pulled up under the section header the way Cooper's section bodies are.
    <div className="w-full flex flex-col items-center gap-[1rem] mt-[-1.5rem]">
      <p className="dark-gray w-slim">
        In the very beginning, users would construct canvases for each day. The
        intent was that the canvases would capture those day's moments, all in
        one place.
      </p>
      {/* The two canvases fade into each other in one phone, in a light gray box as wide
          as the text (like Cooper's images), with Cooper's pause button. (The "after" feed
          phone that sat beside it is out for now.) */}
      <figure className="m-0 w-slim flex flex-col mt-[0.75rem] mb-[1rem]">
        <div
          className={`relative round img-bg w-full grid place-items-center py-[2.5rem] md:py-[3rem] ${paused ? "crossfade-paused" : ""}`}
        >
          {/* The first canvas stays; the second fades in over it and back out (.fade-over),
              so the phone itself never dims. The top phone drops its shadow so the shadow
              doesn't darken while it's showing. */}
          <IPhone
            src={canvases[0].src}
            alt={canvases[0].alt}
            className="ito-phone [grid-area:1/1]"
          />
          <IPhone
            src={canvases[1].src}
            alt={canvases[1].alt}
            className="fade-over ito-phone [grid-area:1/1] !drop-shadow-none"
          />
          <CrossfadePauseButton
            paused={paused}
            onToggle={() => setPaused((v) => !v)}
          />
        </div>
        <figcaption className="sp gray mt-[0.6rem]">
          A canvas for each day
        </figcaption>
      </figure>
      <p className="dark-gray w-slim">
        But, the canvases made each day feel like a design task I had to repeat,
        and there was pressure to beautifully and accurately capture each day
        with just the right photos, songs, and notes, something that was not
        entirely realistic or sustainable.
      </p>
      {/* Moved from Turn 2: the next formats after the canvases, the photo map and the
          songs page. Text then image, like the rest of this turn. */}
      <p className="dark-gray w-slim mt-[1rem]">
        I pivoted to letting each post stand on its own, shifting the focus from
        whole days to individual memories.
      </p>
      <div className="w-slim mt-[0.75rem]">
        <PhoneBox
          phones={[
            // In the order of the app's tabs: Nov 2026, Songs, Photos.
            {
              src: `${P}/v2-calendar-collections.jpg`,
              label: "Calendar and collections",
            },
            { src: `${P}/v2-album-stack.jpg`, label: "Song albums stack" },
            { src: `${P}/v2-photos.jpg`, label: "Photo map" },
          ]}
        />
      </div>
      {/* Closes Turn 1 and leads into Turn 2. */}
      <p className="dark-gray w-slim mt-[1rem]">
        Having separate songs and photos pages didn't quite make looking through feel like
        remembering yet. The next step was to digitally recreate the way people relive
        memories.
      </p>
    </div>
  );
}

// A turn: a plain section header like Cooper's, then its beats (or a written-out body),
// pulled up under the header the way Cooper's section bodies are.
function TurnSection({
  turn,
  after,
  body,
}: {
  turn: Turn;
  after?: ReactNode;
  body?: ReactNode;
}) {
  return (
    <div id={turn.id} className="section">
      <SectionHeader description={turn.title} />
      {turn.intro && (
        <p className="dark-gray w-slim mt-[-1.5rem]">{turn.intro}</p>
      )}
      {body ?? (
        <div
          className={`w-full flex flex-col items-center gap-[4rem] ${turn.intro ? "" : "mt-[-1.5rem]"}`}
        >
          {turn.beats.map((beat) => (
            <BeatView key={beat.title} beat={beat} />
          ))}
          {after}
        </div>
      )}
    </div>
  );
}

// ─── How I built it ──────────────────────────────────────────────────────────────────────

const buildPoints: { title: string; text: string }[] = [
  {
    title: "Specs instead of mockups",
    text: "Most screens never existed in Figma. I wrote what the app should do and feel like in a product spec, and Claude built from it. The spec still holds the reasoning behind the first turn: “every day starts as a blank canvas, and building it is a design task repeated daily.”",
  },
  {
    title: "A real app from week one",
    text: "Every turn above came from living with a working build on my phone: the canvas only felt like a chore once I had to fill one in every day, and sound only mattered once I heard it. A static prototype wouldn't have shown me either.",
  },
  {
    title: "Cheap to try, cheap to cut",
    text: "Building a version took hours, not weeks, so I could try three ways to skim posts and keep none of them, and cut color filters and the second column without regret.",
  },
  {
    title: "Where I still used Figma",
    text: "The deck, the moodboard, the first day canvases and the widget sheet.",
  },
];

export default function Ito() {
  const thisProject = projects.find((p) => p.path === "/ito");
  const sections: section[] = [
    {
      id: "why",
      header: "Why?",
      description:
        "The things we digitally keep record of are scattered across a dozen apps.",
    },
    {
      id: "how-it-works",
      header: "How it works",
      description: "How it works",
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
    // .ito-page sets the one phone height every phone here uses (projects.css).
    <div className="project-content ito-page">
      {/* Same art as the home page card. */}
      <ProjectHeader
        project={thisProject as Project}
        sections={sections}
        hero={<ItoHome />}
      />
      <ProgressRail sections={sections} />
      {/* A size container, so boxes inside can match the header box width (100cqw). */}
      <div className="project-content-rest [container-type:inline-size]">
        {/* WHY */}
        <div id="why" className="section">
          <SectionHeader
            title={section("why").header}
            description={section("why").description}
          />
          <p className="dark-gray w-slim mt-[-1.5rem]">
            Notes for journal entries, Photos for people and food, Spotify for
            songs: we keep pieces of our days in a dozen apps, and none of them
            were made for looking back.
          </p>
          {/* Deck slides 3–6, played by scrolling. */}
          <div className="med-w">
            <ItoWhy />
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div id="how-it-works" className="section">
          {/* No small caption above: the heading already says it. The section's `header`
              still names it in the side rail. */}
          <SectionHeader description={section("how-it-works").description} />
          <HowItWorks />
        </div>

        {/* BRIDGE into the turns */}
        {/* <div className="w-slim flex flex-col gap-[1rem]">
          <h2>It didn't start out this way.</h2>
          <p className="dark-gray">
            The goal never changed: a home for the things we keep record of. What that home looked
            like changed three times, each time because using it showed me something the last
            version got wrong.
          </p>
        </div> */}

        {/* TURN 1 */}
        {/* TURN 1 */}
        <TurnSection turn={turns[0]} body={<TurnOneBody />} />

        {/* TURN 2, with the detour after it */}
        <TurnSection
          turn={turns[1]}
          // after={
          //   <div className="w-slim round img-bg flex flex-col gap-[1rem] p-[1.5rem] md:p-[2rem]">
          //     <p className="sp gray">A detour</p>
          //     <h3>The day everything disappeared</h3>
          //     <p className="dark-gray">
          //       I opened the app and every entry was gone. I still don't know
          //       why, but I used it to redo onboarding: now you can pick many
          //       photos at once and post them together or one post each, dated by
          //       when you posted or when the photo was taken.
          //     </p>
          //     <div className="flex justify-center py-[1rem]">
          //       <IPhone
          //         src={`${P}/p-batch-posting.mp4`}
          //         className="ito-phone"
          //       />
          //     </div>
          //   </div>
          // }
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
            Every line of ito was written with Claude Code, and most of its
            design happened on my phone instead of in Figma.
          </p>
          <div className="w-slim grid grid-cols-1 md:grid-cols-2 gap-[1rem]">
            {buildPoints.map((b) => (
              <div
                key={b.title}
                className="round img-bg p-[1.5rem] flex flex-col gap-[0.5rem]"
              >
                <h3>{b.title}</h3>
                <p className="dark-gray">{b.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CLOSING */}
        <div className="w-slim flex flex-col items-center gap-[1.5rem] text-center">
          <IPhone src={`${P}/p-loading.mp4`} className="ito-phone" />
          <p className="dark-gray">
            The loading animation draws the logo in the direction a timeline
            moves.
          </p>
        </div>
      </div>
    </div>
  );
}
