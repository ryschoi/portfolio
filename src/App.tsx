import "./index.css";
import ResetScroll from "./reset-scroll";
import ScrollToTopButton from "./components/scroll-top";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Work from "./work/work";
import Craft from "./craft";
import About from "./about/about";
import TopBar from "./top-bar";
import Footer from "./footer";

import SnakebiteResponse from "./projects/snakebite-response";
import SnakebiteData from "./projects/snakebite-data";
import Cooper from "./projects/cooper";
import OpenForum from "./projects/open-forum";
import AliHacks from "./projects/ali-hacks";
import PageTitle from "./page-title";
import UnderConstruction from "./under-construction";
import Apple from "./projects/apple";
import DigitalJournal from "./projects/digital-journal";

// The deployed site (a production build) shows the under-construction page; the
// local dev server (`npm run dev`) shows the real site. Set to false to launch.
const UNDER_CONSTRUCTION = import.meta.env.PROD;

export default function App() {
  if (UNDER_CONSTRUCTION) return <UnderConstruction />;

  return (
    <Router>
      <ResetScroll />
      <PageTitle />
      <Layout />
      <ScrollToTopButton />
    </Router>
  );
}

function Layout() {
  // The craft page is locked to the window: the photo map fills the space
  // between the top bar and footer and scrolls on its own, the page doesn't.
  const fitToWindow = useLocation().pathname === "/craft";

  return (
    <div
      className={`flex flex-col ${fitToWindow ? "h-svh overflow-hidden" : "min-h-svh"}`}
    >
      <TopBar />
      <main
        className={`flex flex-col flex-1 min-w-0 ${fitToWindow ? "min-h-0" : ""}`}
      >
        <Routes>
          <Route path="/" element={<Work hero={null} showFilters={false} />} />
          <Route path="/craft" element={<Craft />} />
          <Route path="/about" element={<About />} />
          <Route path="/snakebite-response" element={<SnakebiteResponse />} />
          {/* <Route path="/snakebite-data" element={<SnakebiteData />} /> */}
          <Route path="/cooper" element={<Cooper />} />
          <Route path="/open-forum" element={<OpenForum />} />
          <Route path="/apple" element={<Apple />} />
          <Route path="/digital-journal" element={<DigitalJournal />} />
        </Routes>
      </main>
      <Footer compact={fitToWindow} />
    </div>
  );
}
