import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import projects from "./database/projects.json";

const SITE = "Rebecca Choi";
const PAGES: Record<string, string> = { "/craft": "Craft", "/about": "About" };

// Keeps the browser tab title in step with the page: "Apple • Rebecca Choi".
export default function PageTitle() {
    const { pathname } = useLocation();

    useEffect(() => {
        const name = PAGES[pathname] ?? projects.find((p) => p.path === pathname)?.name;
        document.title = name ? `${name} • ${SITE}` : SITE;
    }, [pathname]);

    return null;
}
