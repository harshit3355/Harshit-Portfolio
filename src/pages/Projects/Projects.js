import React, {useState} from "react";
import ProjectCard from "../../components/ProjectCard/ProjectCard";
import ToolPage from "./ToolPage";
import {IconArrowUpRight} from "../../components/Icons/Icons";
import {repoSlug} from "../../utils/projects";
import {bigProjects} from "../../portfolio";
import "./Projects.scss";

const ALL = "All";
// Prototypes and labs shown before "Show more": two rows of two.
const FIRST_OTHERS = 4;

const toolHref = project => `/projects/${repoSlug(project)}/`;

// "DevOps tools (9)" for screen readers, "DevOps tools 9" on screen.
const Count = ({n}) => (
  <>
    <span className="mono-label" aria-hidden="true">
      {n}
    </span>
    <span className="visually-hidden"> ({n})</span>
  </>
);

// The tool named in /projects/<repo>/, or null.
export const findTool = sub =>
  sub
    ? bigProjects.projects.find(
        p => p.kind === "tool" && repoSlug(p) === sub
      ) || null
    : null;

export default function Projects({route}) {
  const [filter, setFilter] = useState(ALL);
  const [showAll, setShowAll] = useState(false);

  const tool = findTool(route.sub);
  if (tool) {
    return <ToolPage tool={tool} />;
  }

  const projects = bigProjects.projects;
  const tagsOf = project => project.tags || [];
  const filters = [ALL, ...bigProjects.filters].map(name => ({
    name,
    count:
      name === ALL
        ? projects.length
        : projects.filter(p => tagsOf(p).includes(name)).length
  }));

  const matches =
    filter === ALL
      ? projects
      : projects.filter(p => tagsOf(p).includes(filter));
  const tools = matches.filter(p => p.kind === "tool");
  const [lead, ...restTools] = tools;
  const others = matches.filter(p => p.kind !== "tool");
  const hiddenCount = Math.max(others.length - FIRST_OTHERS, 0);

  return (
    <div className="projects">
      <p className="mono-label projects__kicker">{bigProjects.subtitle}</p>

      <div
        className="filters"
        role="group"
        aria-label="Filter projects by topic"
      >
        {filters.map(({name, count}) => (
          <button
            key={name}
            type="button"
            className="filters__chip"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name}
            <span className="filters__count">{count}</span>
          </button>
        ))}
      </div>
      <p className="visually-hidden" role="status">
        {`Showing ${matches.length} of ${projects.length} projects`}
      </p>

      {lead ? (
        <section aria-labelledby="tools-title">
          <h2 className="section-title" id="tools-title">
            {bigProjects.toolsTitle}
            <Count n={tools.length} />
          </h2>
          <ProjectCard project={lead} variant="feature" href={toolHref(lead)} />
          {restTools.length > 0 ? (
            <ul className="projects__grid projects__grid--tools">
              {restTools.map(project => (
                <li key={project.projectName}>
                  <ProjectCard project={project} href={toolHref(project)} />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {others.length > 0 ? (
        <section aria-labelledby="others-title">
          <h2 className="section-title" id="others-title">
            {bigProjects.othersTitle}
            <Count n={others.length} />
          </h2>
          {/* Every card stays in the page (hidden, not removed) so search
              engines see all of them. */}
          <ul className="projects__grid" id="other-projects">
            {others.map((project, i) => (
              <li
                key={project.projectName}
                hidden={!showAll && i >= FIRST_OTHERS}
              >
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hiddenCount > 0 ? (
        <div className="projects__more">
          <button
            type="button"
            className="btn"
            aria-expanded={showAll}
            aria-controls="other-projects"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll
              ? "Show fewer"
              : `Show ${hiddenCount} more prototypes and labs`}
          </button>
        </div>
      ) : null}

      <p className="projects__github">
        <a
          className="text-link"
          href="https://github.com/harshit3355?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
        >
          More on GitHub
          <IconArrowUpRight />
          <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
}
