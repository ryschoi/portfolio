import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { section } from "../projects/section";

// The side nav from the ito process book: a thin rail down the right of the screen with one
// segment per section, each as tall (relative to the others) as its section is on the page.
// A segment fills as you read through its section; the one you're in is drawn darker.
// Hovering a segment shows the section's name beside the pointer; clicking jumps to it.
// Scrolling into a new section shows its name for a moment too, its top level with the
// top of the section's segment.
// The mark at the top goes back to the top of the page.
// It sits on the right edge and stands in for the scrollbar, which is hidden while the
// rail is on the page.
//
// Progress and sizes are set straight on the elements (not through state) so scrolling
// doesn't re-render the rail.

// How long a section's name shows after you scroll into it.
const FLASH_MS = 1400;

export default function ProgressRail({
  sections,
  mark,
}: {
  sections: (section & { dates?: string })[];
  mark?: string; // image for the back-to-top button
}) {
  const segsRef = useRef<HTMLDivElement>(null);

  // Hide the page's scrollbar (the .no-scrollbar utility in index.css) while the rail is up.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("no-scrollbar");
    return () => html.classList.remove("no-scrollbar");
  }, []);

  useEffect(() => {
    const segs = segsRef.current;
    if (!segs) return;
    const links = Array.from(segs.children) as HTMLElement[];
    const els = sections.map((s) => document.getElementById(s.id));

    // The section you're in, and whether the rail has measured once: arriving on the page
    // (or reloading mid-page) doesn't flash a name, only scrolling into a new section does.
    let current = -1;
    let measured = false;
    let flashTimer = 0;
    const flash = (i: number) => {
      clearTimeout(flashTimer);
      links.forEach((link) => link.removeAttribute("data-flash"));
      const tip = links[i].querySelector<HTMLElement>(".rail-tip");
      if (tip) tip.style.top = "0px";
      links[i].setAttribute("data-flash", "");
      flashTimer = window.setTimeout(() => links[i].removeAttribute("data-flash"), FLASH_MS);
    };

    const progress = () => {
      // The reading point runs from the top of the window (at the top of the page) to its
      // bottom (at the end of the page), so the last section can fill too.
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = scrollY + innerHeight * (max > 0 ? scrollY / max : 0);
      let active = -1;
      els.forEach((el, i) => {
        if (!el) return;
        const top = el.getBoundingClientRect().top + scrollY;
        const f = Math.min(1, Math.max(0, (y - top) / el.offsetHeight));
        const fill = links[i].querySelector<HTMLElement>(".rail-fill");
        if (fill) fill.style.transform = `scaleY(${f})`;
        links[i].toggleAttribute("data-on", f > 0 && f < 1);
        if (f > 0 && f < 1 && active < 0) {
          active = i;
        }
      });
      if (active !== current) {
        if (active >= 0 && measured) flash(active);
        current = active;
      }
      measured = true;
    };
    const resize = () => {
      els.forEach((el, i) => {
        if (el) links[i].style.flexGrow = String(el.offsetHeight);
      });
      progress();
    };

    resize();
    const observer = new ResizeObserver(resize);
    els.forEach((el) => el && observer.observe(el));
    addEventListener("scroll", progress, { passive: true });
    addEventListener("resize", progress);
    return () => {
      observer.disconnect();
      clearTimeout(flashTimer);
      removeEventListener("scroll", progress);
      removeEventListener("resize", progress);
    };
  }, [sections]);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const goTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().top + scrollY - 24,
      behavior: reduce() ? "auto" : "smooth",
    });
  };

  // The label follows the pointer along tall segments.
  const follow = (e: React.MouseEvent<HTMLButtonElement>) => {
    const tip = e.currentTarget.querySelector<HTMLElement>(".rail-tip");
    if (tip) tip.style.top = `${e.clientY - e.currentTarget.getBoundingClientRect().top}px`;
  };

  // Rendered into <body>: the page content creates its own stacking context, which would
  // otherwise draw over the rail whatever its z-index.
  return createPortal(
    <nav
      aria-label="Sections"
      className="hidden lg:flex fixed right-[8px] top-[76px] bottom-[96px] w-[24px] flex-col items-center gap-[14px] z-[9999]"
    >
      {mark && (
        <button
          type="button"
          aria-label="Back to the top"
          onClick={() => window.scrollTo({ top: 0, behavior: reduce() ? "auto" : "smooth" })}
          className="flex-none w-[22px] h-[22px] opacity-55 hover:opacity-100 transition-opacity cursor-pointer"
        >
          {/* The mark is white (made for the dark process book): inverted on the light theme. */}
          <img src={mark} alt="" className="w-full h-full invert in-[.dark]:invert-0" />
        </button>
      )}
      <div ref={segsRef} className="flex-1 min-h-0 w-full flex flex-col gap-[6px]">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => goTo(s.id)}
            onMouseMove={follow}
            aria-label={s.dates ? `${s.header}, ${s.dates}` : s.header}
            className="group relative block basis-0 min-h-[10px] cursor-pointer"
            style={{ flexGrow: 1 }}
          >
            {/* Track */}
            <span className="absolute left-1/2 top-0 bottom-0 w-[4px] -ml-[2px] rounded-[2px] bg-[var(--text)] opacity-[0.12] group-hover:opacity-[0.24] transition-opacity" />
            {/* Fill: faint once read, dark in the section you're in */}
            <span
              className="rail-fill absolute left-1/2 top-0 h-full w-[4px] -ml-[2px] rounded-[2px] bg-[var(--light-gray)] group-data-[on]:bg-[var(--text)] origin-top transition-colors"
              style={{ transform: "scaleY(0)" }}
            />
            {/* Label */}
            <span className="rail-tip absolute right-[28px] top-1/2 -translate-y-1/2 translate-x-[4px] group-hover:translate-x-0 group-focus-visible:translate-x-0 group-data-[flash]:translate-x-0 group-data-[flash]:translate-y-0 w-max max-w-[12rem] px-[11px] py-[7px] rounded-[8px] bg-[var(--bg)] border border-[var(--text)]/10 text-[13px] leading-[1.35] text-right text-[var(--text)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[flash]:opacity-100 pointer-events-none transition-[opacity,translate] duration-200 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
              {s.header}
              {s.dates && <small className="block text-[11px] text-[var(--gray)] mt-[2px]">{s.dates}</small>}
            </span>
          </button>
        ))}
      </div>
    </nav>,
    document.body,
  );
}
