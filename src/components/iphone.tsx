// An iPhone 17 Pro (silver), the same mockup as the ito deck. The bezel is an image
// (1260×2576) whose screen is cut out: transparent from (67, 64), 1126×2448. The screen sits
// underneath, positioned in percentages of that image, so the phone scales with whatever
// width or height it's given. Size it with a width (w-…) or a height (h-…); the aspect
// ratio is fixed.
//
// The screen is light gray until it gets a `src`: a recording (.mov/.mp4/.webm, autoplays
// muted on a loop) or an image. iPhone 17 Pro screen recordings (1206×2622) are the same
// shape as the screen, so they fill it without cropping.

import { useEffect, useRef, useState } from "react";

// `poster` is a still shown while a recording loads. `sound` gives a recording a button to
// unmute it (it still starts muted, since browsers block autoplay with sound).
export type PhoneMedia = { src?: string; alt?: string; poster?: string; sound?: boolean };

// A recording that only plays while it's on screen, so a page of them doesn't load and run
// all at once.
function ScreenVideo({ src, poster, sound }: { src: string; poster?: string; sound?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <video
        ref={ref}
        loop
        muted={muted}
        playsInline
        preload="none"
        src={src}
        poster={poster}
        className="w-full h-full object-cover"
      />
      {sound && (
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-pressed={!muted}
          className="absolute bottom-[6%] left-1/2 -translate-x-1/2 px-[0.8rem] py-[0.35rem] rounded-full bg-black/60 text-white text-[0.75rem] backdrop-blur cursor-pointer whitespace-nowrap"
        >
          {muted ? "Tap for sound" : "Mute"}
        </button>
      )}
    </>
  );
}

const BEZEL = "/images/work/ito/iphone-bezel.png";
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const W = 1260;
const H = 2576;
// The screen, a pixel bigger than the cut-out on every side so no gap shows at its edge.
const SCREEN = { x: 66, y: 63, w: 1128, h: 2450, r: 136 };

export default function IPhone({
  src,
  alt,
  poster,
  sound,
  className = "",
  style,
}: PhoneMedia & { className?: string; style?: React.CSSProperties }) {
  const isVideo = src && /\.(mov|mp4|webm)$/i.test(src);
  return (
    <div
      className={`relative aspect-[1260/2576] drop-shadow-[0_1.5rem_2rem_rgba(0,0,0,0.18)] ${className}`}
      style={style}
    >
      <div
        className="absolute overflow-hidden bg-[#e4e4e2]"
        style={{
          left: pct(SCREEN.x, W),
          top: pct(SCREEN.y, H),
          width: pct(SCREEN.w, W),
          height: pct(SCREEN.h, H),
          // Elliptical, so the corners stay round on the tall box.
          borderRadius: `${pct(SCREEN.r, SCREEN.w)} / ${pct(SCREEN.r, SCREEN.h)}`,
        }}
      >
        {src &&
          (isVideo ? (
            <ScreenVideo src={src} poster={poster} sound={sound} />
          ) : (
            <img src={src} alt={alt ?? ""} className="w-full h-full object-cover" />
          ))}
      </div>
      <img src={BEZEL} alt="" className="absolute inset-0 w-full h-full pointer-events-none" />
    </div>
  );
}
