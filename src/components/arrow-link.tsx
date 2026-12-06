import { useState } from "react";

// Link that shows an up-right arrow tooltip above the text, tracking the cursor horizontally.
export default function ArrowLink({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
    const [isHovering, setIsHovering] = useState(false);
    const [x, setX] = useState(0);

    const track = (e: React.MouseEvent<HTMLAnchorElement>) => {
        const rect = e.currentTarget.parentElement!.getBoundingClientRect();
        setX(e.clientX - rect.left);
    };

    return (
        <div className="relative w-fit">
            <a
                className={className}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={(e) => { track(e); setIsHovering(true); }}
                onMouseLeave={() => setIsHovering(false)}
                onMouseMove={track}
            >
                {children}
            </a>
            {isHovering && (
                <p className="copyTooltip gray" style={{ left: x, bottom: "95%", margin: 0, paddingBottom: 0, transform: "translateX(-50%)", pointerEvents: "none" }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="var(--gray)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-label="Opens in new tab">
                        <path d="M3 9L9 3M4 3h5v5" />
                    </svg>
                </p>
            )}
        </div>
    );
}
