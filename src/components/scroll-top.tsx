import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const BASE_BOTTOM = 48; // matches .up-arrow's bottom: 3rem
const FOOTER_GAP = 24; // space kept between the button and the footer's divider

export default function ScrollToTopButton() {
    // Near the bottom of the page the footer scrolls into the button's corner, so
    // the button rides up with it and stays just above the footer's divider.
    const [bottom, setBottom] = useState(BASE_BOTTOM);
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const divider = document.querySelector("#footer hr") ?? document.getElementById("footer");
            if (!divider) return setBottom(BASE_BOTTOM);
            const top = divider.getBoundingClientRect().top;
            setBottom(Math.max(BASE_BOTTOM, window.innerHeight - top + FOOTER_GAP));
        };
        const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        // The footer can mount or move without a scroll (route changes, images loading).
        const observer = new ResizeObserver(schedule);
        observer.observe(document.body);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            observer.disconnect();
        };
    }, []);

    return createPortal(
        <button
            onClick={() =>
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
            className="h4 up-arrow subtle-shadow rounded-full"
            style={{ bottom }}
        >
            ↑
        </button>
        ,
        document.body
    );
}
