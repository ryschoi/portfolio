import type { ReactNode } from "react";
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
  hero,
}: {
  project: Project;
  sections: section[];
  // What goes in the image box instead of the frontImage, e.g. the same art as the
  // project's home page card.
  hero?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center mb-[6rem] w-full gap-[2rem]">
      {/* IMAGE */}
      {hero ? (
        <div className="round img-bg w-full flex justify-center overflow-hidden">{hero}</div>
      ) : (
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
      )}
      {/* One centered column: the two-liner, then the year / role line and any extras. */}
      <div className="w-[min(40rem,85vw)] self-center flex flex-col gap-[0.75rem] mb-[3rem]">
        {/* <h3 className="tracking-[-0.3px]">{project.summary}</h3> */}
        {/* the two-liner; projects without one yet still show their overview */}
        <h3 className="tracking-[-0.3px]">{project.twoLiner || project.overview}</h3>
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
      <hr className="w-full" />
    </div>
  );
}
