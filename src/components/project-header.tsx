import { Project } from "../projects/project";
import ProcessBox from "./process";
import { section } from "../projects/section";

// "[year], [roleSummary]" when the project has a role summary; otherwise
// "[year], [role] / [team]". Leaves out any part the project doesn't have.
export function projectCredit(project: Project) {
  const summary = project.roleSummary?.trim();
  if (summary) return `${project.year}, ${summary}`;
  const role = project.role.trim();
  const team = project.team.map((t) => t.trim()).filter(Boolean).join(", ");
  const who = [role, team].filter(Boolean).join(" / ");
  return [project.year, who].filter(Boolean).join(", ");
}

export default function ProjectHeader({
  project,
  sections,
}: {
  project: Project;
  sections: section[];
}) {
  return (
    <div className="flex flex-col items-center mb-[6rem] w-full gap-[2rem]">
      {/* IMAGE */}
      <div className="round img-bg w-full flex align-center justify-center py-[3vw]">
        <img
          src={project.frontImage}
          alt=""
          className={
            project.vertical === true
              ? "w-[26rem] max-w-[85vw] subtle-shadow"
              : "w-[44rem] max-w-[85vw] subtle-shadow"
          }
        />
      </div>
      {/* Two columns on desktop (stacked on mobile): the project's name and year on the
          left, formatted like the top bar (name, then the year in gray), and the
          overview and details on the right. */}
      <div className="mob-mid-w grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-x-[2rem] gap-y-[0.75rem] mb-[3rem]">
        <h3 className="tracking-[-0.3px]">
          {project.name}
          <span className="gray ml-[0.25rem]">{project.year}</span>
        </h3>
        <div className="flex flex-col gap-[0.75rem]">
          {/* <h3 className="tracking-[-0.3px]">{project.summary}</h3> */}
          <h3 className="tracking-[-0.3px]">{project.overview}</h3>
          <p className="gray">{projectCredit(project)}</p>
          {project.id === 13 && (
            <p className="gray">
              I was reached out to by one of my friends to complete some quick
              design work for this hackathon. I did the UI for the internal
              admission portal along with the design for the sponsorship
              package, resulting in partnerships with companies like Vercel and
              Anthropic.
            </p>
          )}
        </div>
      </div>
      <hr className="w-full" />
    </div>
  );
}
