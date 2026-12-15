import "./projects.css";
import { projects } from "../database";
import ProjectHeader from "../components/project-header";
import { Project } from "./project";
import SectionHeader from "../components/section-header";
import { section } from "./section";
import FloatingNav from "../components/floating-nav";

export default function DigitalJournal() {
    const thisProject = projects.find(p => p.path === "/digital-journal");
    const sections: section[] = [
        { id: "research", header: "Research", description: "Learning about snakebites, specifically in Africa", optional: "I started off by researching the current state of the snakebite crisis and how one might prevent fatal encounters with snakes, focusing material specific to Botswana or Africa." },
        { id: "poster-and-concept-design", header: "Concept and poster design", description: "Developing a clean and easily-understandable visual style", optional: "" },
        { id: "wallet-cards", header: "Wallet cards", description: "Transferring poster contents into bite-size pieces of information for wallet cards", optional: "After the poster, I created a set of wallet cards with the same content on the poster for people to have a way to access the information more conveniently." },
    ];

    return (
        <div className="project-content">
            <ProjectHeader project={thisProject as Project} sections={sections} />
            <FloatingNav sections={sections} />
            <div className="project-content-rest">
                <div className="section" id="research">
                    <SectionHeader title={sections[0].header} description={sections[0].description} />
                    <p className="mt-no-optional w-slim dark-gray">Hi</p>
                </div>
            </div>
        </div>
    );
}
