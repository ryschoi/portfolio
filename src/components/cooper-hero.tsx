import { useEffect, useRef } from "react";
import { Project } from "../projects/project";
import { projectCredit } from "./project-header";

// Cooper's landing section, modeled on Apple's product heroes: one tall tile where the
// artwork bleeds off the edges and dissolves into the tile, with the title and headline
// set over it at the bottom-left and the credit as a pill at the bottom-right, instead
// of an image dropped in the middle of a box with the text underneath.
export default function CooperHero({ project }: { project: Project }) {
  const art = useRef<HTMLDivElement>(null);

  // Gentle parallax: the artwork drifts a little slower than the page.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.min(window.scrollY, 900);
      if (art.current) art.current.style.transform = `translate3d(0, ${y * 0.12}px, 0) scale(${1 + y * 0.0001})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <section className="relative isolate overflow-hidden w-[108.6957%] max-w-none shrink-0 h-[50rem] lg:h-[max(34rem,min(48rem,calc(100svh-8rem)))]">
      {/* soft light behind the artwork so it doesn't sit on a flat fill */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 70% at 78% 28%, rgba(255,255,255,0.65), transparent 70%)",
        }}
      />

      {/* artwork: bleeds off the top and right edges (no border), fades out toward the bottom and left */}
      <div ref={art} className="absolute inset-0 -z-0 will-change-transform hero-rise">
        <video
          src="/images/work/cooper/job_compare.mov"
          autoPlay
          loop
          muted
          playsInline
          aria-label="Screen recording of comparing jobs on Cooper"
          className="absolute top-0 left-[16%] w-[42rem] lg:left-[34%] lg:w-[min(90rem,80vw)] max-w-none [--fa:24%] [--fb:56%] lg:[--fa:56%] lg:[--fb:96%]"
          style={{
            // fades out toward the bottom and the left, so the text has clear space
            WebkitMaskImage: "linear-gradient(to bottom, #000 var(--fa), transparent var(--fb)), linear-gradient(to right, transparent 0%, #000 5%)",
            maskImage: "linear-gradient(to bottom, #000 var(--fa), transparent var(--fb)), linear-gradient(to right, transparent 0%, #000 5%)",
            WebkitMaskComposite: "source-in",
            maskComposite: "intersect",
          }}
        />
      </div>

      {/* text over the faded part of the artwork, lined up with the page's content column */}
      <div className="absolute inset-x-0 bottom-0 px-[4%] pb-[1.5rem] md:pb-[3rem]">
        <div className="relative flex flex-col gap-[0.75rem] max-w-[36rem] hero-rise" style={{ animationDelay: "120ms" }}>
          {/* soft blur behind the text: feathered so it has no visible edge */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-[7rem] -inset-y-[6rem] -z-10 backdrop-blur-[40px] bg-[color-mix(in_srgb,var(--bg)_55%,transparent)]"
            style={{
              WebkitMaskImage: "radial-gradient(closest-side, #000 70%, transparent 100%)",
              maskImage: "radial-gradient(closest-side, #000 70%, transparent 100%)",
            }}
          />
          <h1 className="text-[clamp(1.9rem,3.4vw,3.1rem)] font-medium leading-[1.04] tracking-[-0.035em]">
            {project.summary}
          </h1>
          <p className="gray mt-[0.5rem]">{projectCredit(project)}</p>
          <p className="gray">
            Made with{" "}
            <a href="https://www.sandboxnu.com" target="_blank" rel="noreferrer" className="underline">
              Sandbox NU
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
