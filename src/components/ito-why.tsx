import { useEffect, useRef, useState } from "react";

// The "Why?" sequence from the ito deck (slides 3 → 6), driven by scroll instead of clicks.
// The deck Smart Animates between three states of the same icons:
//   1. clustered  — every app we keep records in, bunched together
//   2. spread     — pushed to the edges around "A home for things we digitally keep record of"
//   3. collapsed  — all of them shrink into the middle and the ito icon takes their place,
//                   then the name's meaning and its construction lines appear (slide 6).
// Positions are the slides' own, in a 1920×1080 frame, so they're stored as percentages.

const W = 1920;
const H = 1080;
const ICON = 160;
const DIR = "/images/work/ito/why";

type Icon = { name: string; a: [number, number]; b: [number, number] };

// The exported PNGs keep each icon's own corner shape.
// a = slide 3 (clustered), b = slide 4 (spread). Slide 5 puts every icon at (888, 449).
// The cluster starts CLUSTER_LIFT higher than on the slide: the stage pins while the
// section's intro text is still on screen, and this keeps the cluster close under it.
const icons: Icon[] = [
  { name: "photos", a: [838, 262], b: [899, 172] },
  { name: "spotify", a: [1072, 337], b: [1381, 92] },
  { name: "notes", a: [678, 447], b: [496, 92] },
  { name: "calendar", a: [875, 448], b: [880, 759] },
  { name: "health", a: [491, 497], b: [165, 279] },
  { name: "weather", a: [1249, 498], b: [1611, 359] },
  { name: "beli", a: [1062, 525], b: [1531, 759] },
  { name: "pinterest", a: [661, 627], b: [165, 690] },
  { name: "bookmarks", a: [850, 657], b: [551, 806] },
  { name: "journal", a: [1035, 707], b: [1221, 806] },
];
const CENTER: [number, number] = [888, 449];
const CLUSTER_LIFT = 110;

// Scroll progress (0–1) at which each move starts and ends.
const SPREAD = [0.12, 0.34] as const;
const HEADLINE_OUT = [0.42, 0.5] as const;
const COLLAPSE = [0.5, 0.66] as const;
const LOGO_IN = [0.58, 0.7] as const;
const MEANING = [0.72, 0.84] as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
// The deck uses ease-in at 0.3s per click; over a scroll, ease-in-out reads better both ways.
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const phase = (p: number, [start, end]: readonly [number, number]) =>
  ease(clamp((p - start) / (end - start)));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pctX = (x: number) => `${(x / W) * 100}%`;
const pctY = (y: number) => `${(y / H) * 100}%`;

function Stage({ p, className = "" }: { p: number; className?: string }) {
  const spread = phase(p, SPREAD);
  const collapse = phase(p, COLLAPSE);
  const meaning = phase(p, MEANING);
  const logo = phase(p, LOGO_IN);
  // The headline comes in with the spread and is gone before the icons start to collapse,
  // so they never pass over it.
  const headline = spread * (1 - phase(p, HEADLINE_OUT));

  return (
    <div
      className={`relative aspect-[16/9] [container-type:inline-size] ${className}`}
      aria-hidden
    >
      {icons.map((icon) => {
        const [ax, ay] = icon.a;
        const [bx, by] = icon.b;
        const x = lerp(lerp(ax, bx, spread), CENTER[0], collapse);
        const y = lerp(lerp(ay - CLUSTER_LIFT, by, spread), CENTER[1], collapse);
        return (
          <img
            key={icon.name}
            src={`${DIR}/${icon.name}.png`}
            alt=""
            className="absolute"
            style={{
              left: pctX(x),
              top: pctY(y),
              width: pctX(ICON),
              opacity: 1 - collapse,
              transform: `scale(${lerp(1, 0.6, collapse)})`,
            }}
          />
        );
      })}

      {/* Slide 4 headline */}
      <p
        className="absolute inset-0 flex items-center justify-center text-center text-[4.2cqw] leading-[1.25] px-[24%]"
        style={{ opacity: headline }}
      >
        A home for things we digitally keep record of
      </p>

      {/* The ito icon. The PNG carries its soft shadow, so it's 355px square around the
          255px icon at (833, 413). */}
      <img
        src={`${DIR}/ito-logo.png`}
        alt=""
        className="absolute"
        style={{
          left: pctX(783),
          top: pctY(363),
          width: pctX(355),
          opacity: logo,
          transform: `scale(${lerp(0.85, 1, logo)})`,
        }}
      />

      {/* Slide 6: the construction lines behind the slanted wordmark, then the meaning. */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 w-full h-full"
        style={{ opacity: meaning }}
      >
        <g stroke="#b5a52c" strokeWidth="2.5" strokeDasharray="3 7" fill="none" opacity="0.8">
          <line x1="905" y1="395" x2="905" y2="672" />
          <line x1="725" y1="512" x2="1030" y2="670" />
          <line x1="795" y1="672" x2="1275" y2="392" />
        </g>
      </svg>
      <p
        className="absolute left-0 right-0 top-[19%] text-center text-[2.3cqw]"
        style={{ opacity: meaning, transform: `translateY(${lerp(8, 0, meaning)}px)` }}
      >
        be’<span className="font-semibold">ito</span> (Hebrew): in its time
      </p>
    </div>
  );
}

export default function ItoWhy() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const track = trackRef.current;
      const pin = pinRef.current;
      if (!track || !pin) return;
      const rect = track.getBoundingClientRect();
      // 0 when the stage pins (the track's top reaches the pin's sticky top), 1 when it
      // unpins (the track's bottom reaches the stage's bottom).
      const pinTop = parseFloat(getComputedStyle(pin).top) || 0;
      const travel = rect.height - pin.offsetHeight;
      setP(travel > 0 ? clamp((pinTop - rect.top) / travel) : 0);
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
  }, [reduced]);

  // Without motion, show the two states that carry the message, one after the other.
  if (reduced) {
    return (
      <div className="w-full flex flex-col gap-[1rem]">
        <Stage p={0.4} className="w-full" />
        <Stage p={1} className="w-full" />
      </div>
    );
  }

  // No frame: the stage sits on the page. It's 16:9 at the full width available, but no
  // taller than 76vh. The wrapper is a container so the stage's height (--stage-h) can be
  // worked out in CSS. The pinned box is exactly the stage's height, so the stage starts
  // right under the text above it, then pins centered in the viewport. The track is tall
  // so the pinned stage has room to play out.
  //
  // The stage is mostly empty at the top at first (the cluster starts 14% down) and at the
  // bottom at the end (the last frame ends 67% down), so the track's margins trim those
  // bands, as shares of the stage's height so the trim fits every screen size.
  return (
    <div className="w-full [container-type:inline-size]">
      <div
        ref={trackRef}
        className="relative w-full [--stage-h:min(56.25cqw,76vh)]"
        style={{
          height: "calc(var(--stage-h) + 220vh)",
          marginTop: "calc(var(--stage-h) * -0.1)",
          marginBottom: "calc(var(--stage-h) * -0.3)",
        }}
      >
        <div
          ref={pinRef}
          className="sticky flex justify-center"
          style={{ top: "calc(50vh - var(--stage-h) / 2)", height: "var(--stage-h)" }}
        >
          <Stage p={p} className="h-full" />
        </div>
      </div>
    </div>
  );
}
