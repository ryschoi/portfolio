// An iPhone 17 Pro (silver), the same mockup as the ito deck. The bezel is an image
// (1260×2576) whose screen is cut out: transparent from (67, 64), 1126×2448. The screen sits
// underneath, positioned in percentages of that image, so the phone scales with whatever
// width or height it's given. Size it with a width (w-…) or a height (h-…); the aspect
// ratio is fixed.
//
// The screen is light gray until it gets a `src`: a recording (.mov/.mp4/.webm, autoplays
// muted on a loop) or an image. iPhone 17 Pro screen recordings (1206×2622) are the same
// shape as the screen, so they fill it without cropping.

// `poster` is a still shown while a recording loads.
export type PhoneMedia = { src?: string; alt?: string; poster?: string };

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
  className = "",
}: PhoneMedia & { className?: string }) {
  const isVideo = src && /\.(mov|mp4|webm)$/i.test(src);
  return (
    <div
      className={`relative aspect-[1260/2576] drop-shadow-[0_1.5rem_2rem_rgba(0,0,0,0.18)] ${className}`}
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
            <video autoPlay loop muted playsInline src={src} poster={poster} className="w-full h-full object-cover" />
          ) : (
            <img src={src} alt={alt ?? ""} className="w-full h-full object-cover" />
          ))}
      </div>
      <img src={BEZEL} alt="" className="absolute inset-0 w-full h-full pointer-events-none" />
    </div>
  );
}
