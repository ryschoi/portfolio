import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { projects } from "./database";

// Site header: name (home link) and a subtitle on the left, page links on the right.
// The subtitle is the tagline on the work page and the project's name followed
// by its year in gray on a project page.
// On mobile the subtitle drops below the name/links row.
const SHOW_DELAY_MS = 180; // pause before the header returns on scroll-up

export default function TopBar() {
  const { pathname } = useLocation();

  // Already home: the name scrolls back to the top instead of re-navigating.
  const handleHomeClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const isHome = pathname === "/";

  // Every page: the header slides away when scrolling down and comes back as soon
  // as you scroll up (or when you're at the top).
  const [hidden, setHidden] = useState(false);
  // At the very top nothing sits under the header, so the fade stays off; otherwise its
  // tail would tint the top edge of the first project.
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    let lastY = window.scrollY;
    setAtTop(lastY <= 0);
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y <= 0);
      if (Math.abs(y - lastY) < 4) return; // ignore jitter
      if (y > lastY && y > 80) {
        clearTimeout(showTimer);
        showTimer = undefined;
        setHidden(true);
      } else if (y <= lastY && showTimer === undefined) {
        // Scrolling up: wait a beat before bringing the header back.
        showTimer = setTimeout(() => { showTimer = undefined; setHidden(false); }, SHOW_DELAY_MS);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(showTimer); window.removeEventListener("scroll", onScroll); setHidden(false); };
  }, [pathname]);
  const project = projects.find((p) => p.path === pathname);
  const subtitle = isHome
    ? "Product designer building scalable systems and invisible interfaces"
    : project && (
        <>
          {project.name}
          <span className="gray ml-[0.25rem]">{project.year}</span>
        </>
      );

  const links = [
    { name: "Craft", path: "/craft" },
    { name: "About", path: "/about" },
  ];

  return (
    <header
      className={`flex flex-wrap md:flex-nowrap items-baseline justify-between gap-y-[0.75rem] pt-[1.875rem] md:mb-[0.5rem] mb-[1rem] ${
        `sticky top-0 z-50 -mx-[4.3478%] px-[4.3478%] pb-[1.5rem] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${hidden ? "-translate-y-[calc(100%_+_2rem)]" : ""}`
      }`}
    >
      {/* Progressive blur: stacked blur layers, each masked to a band, so the blur fades
          out smoothly with no visible edge. A page-colored tint fades out alongside it
          so the dark text stays readable over dark images.
          The header only slides (no opacity fade): while an ancestor's opacity is below 1,
          backdrop-filter renders nothing, so the blur would pop in after the text. It slides
          an extra 2rem to clear the blur's overhang below the header. */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 -bottom-[2rem] -z-10 transition-opacity duration-300 ${atTop ? "opacity-0" : ""}`}>
        {[
          [16, "black 0%, black 40%, transparent 60%"],
          [8, "transparent 20%, black 40%, black 55%, transparent 75%"],
          [4, "transparent 40%, black 60%, black 70%, transparent 88%"],
          [1.5, "transparent 60%, black 78%, black 85%, transparent 100%"],
        ].map(([blur, stops]) => (
          <div
            key={blur}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${blur}px)`,
              WebkitBackdropFilter: `blur(${blur}px)`,
              maskImage: `linear-gradient(to bottom, ${stops})`,
              WebkitMaskImage: `linear-gradient(to bottom, ${stops})`,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--bg)_80%,transparent)_0%,color-mix(in_srgb,var(--bg)_60%,transparent)_45%,color-mix(in_srgb,var(--bg)_20%,transparent)_75%,transparent_100%)]" />
      </div>
      <div className="contents md:flex md:items-baseline">
        <Link
          to="/"
          onClick={handleHomeClick}
          className="font-medium text-[1.05rem] tracking-[-0.02em] no-underline md:w-[13.125rem] md:shrink-0"
        >
          Rebecca Choi
        </Link>
        {subtitle && (
          // On desktop, a project's name lines up with the project header's centered
          // column (mob-mid-w: min(85vw, 832px) inside #root's 92vw), offset by the
          // name's fixed width; it falls back to sitting right after the name when
          // that column starts further left than the name ends.
          <p
            className={`font-normal text-[1rem] order-last w-full md:order-none md:w-auto ${
              isHome
                ? ""
                : "md:ml-[max(0px,calc((92vw_-_min(85vw,832px))_/_2_-_13.125rem))]"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      <nav className="flex gap-[1.75rem]">
        {links.map(({ name, path }) => (
          <Link
            key={path}
            to={path}
            className={`font-normal text-[1rem] no-underline green-hover ${pathname === path ? "nav-active" : ""}`}
          >
            {name}
          </Link>
        ))}
      </nav>
    </header>
  );
}
