import React, {useRef} from "react";
import CompareBars from "../../components/CompareBars/CompareBars";
import CopyButton from "../../components/CopyButton/CopyButton";
import ProjectCard, {
  FigureDialog
} from "../../components/ProjectCard/ProjectCard";
import {IconArrowUpRight, IconLayers} from "../../components/Icons/Icons";
import {anatomyHref, hasAnatomy} from "../../utils/anatomy";
import {
  clickName,
  hueStyle,
  repoSlug,
  repoUrl,
  statusLabel,
  withCode
} from "../../utils/projects";
import {bigProjects, upstreamContributions} from "../../portfolio";
import studies from "../../data/case-studies.json";

const External = ({href, children, ...rest}) => (
  <a
    className="text-link"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    {...rest}
  >
    {children}
    <IconArrowUpRight />
    <span className="visually-hidden"> (opens in a new tab)</span>
  </a>
);

// Related row: one upstream PR when the tool is tagged Kubernetes, then up to
// two tools sharing a tag, in list order. scripts/prerender.js does the same.
function related(tool) {
  const tags = tool.tags || [];
  const tools = bigProjects.projects
    .filter(
      p =>
        p.kind === "tool" &&
        p !== tool &&
        (p.tags || []).some(tag => tags.includes(tag))
    )
    .slice(0, 2);
  const pr = tags.includes("Kubernetes")
    ? upstreamContributions.pullRequests.find(p =>
        (p.tags || []).includes("Kubernetes")
      )
    : null;
  return {tools, pr};
}

function Related({tool}) {
  const {tools, pr} = related(tool);
  if (tools.length === 0 && !pr) return null;
  const links = [
    ...tools.map(p => (
      <a key={p.projectName} href={`/projects/${repoSlug(p)}/`}>
        {p.projectName}
      </a>
    )),
    pr ? (
      <External
        key="pr"
        href={`https://github.com/${pr.repo}/pull/${pr.number}`}
      >
        {pr.project} #{pr.number}
      </External>
    ) : null
  ].filter(Boolean);
  return (
    <nav aria-label="Related" className="related">
      <span className="mono-label">Related</span>
      {links.map((link, i) => (
        <React.Fragment key={i}>
          {i > 0 ? <span aria-hidden="true">·</span> : null}
          {link}
        </React.Fragment>
      ))}
    </nav>
  );
}

// One h2 section of a case study, ending in a link to the README section.
function Section({id, title, source, children}) {
  return (
    <section className="case__section" aria-labelledby={`case-${id}`}>
      <h2 className="section-title" id={`case-${id}`}>
        {title}
      </h2>
      {children}
      {source ? (
        <p className="case__source">
          <External href={source}>Full section on GitHub</External>
        </p>
      ) : null}
    </section>
  );
}

const Paragraphs = ({items = []}) =>
  items.map(text => (
    <p className="case__text" key={text}>
      {withCode(text)}
    </p>
  ));

function Verify({tool, slug}) {
  const {assets, commands, ci, docs} = tool.verify;
  return (
    <Section id="verify" title="Try it and verify it">
      <p className="case__text">
        Release assets:{" "}
        {assets.map((name, i) => (
          <React.Fragment key={name}>
            {i > 0 ? ", " : null}
            <code>{name}</code>
          </React.Fragment>
        ))}
      </p>
      {commands.map(command => (
        <div className="code" key={command}>
          <pre className="code-block">
            <code>{command}</code>
          </pre>
          <CopyButton
            text={command}
            className="code__copy"
            aria-label="Copy the command"
            data-goatcounter-click={`verify-copy-${slug}`}
          />
        </div>
      ))}
      <p className="case__text">Tested by a {ci}.</p>
      <p className="case__source">
        <External href={docs}>Quick start on GitHub</External>
      </p>
    </Section>
  );
}

// /projects/<repo>/: the case study when there is one, otherwise the tool's
// card in full. The page h1 (the tool name) comes from PagePanel.
export default function ToolPage({tool}) {
  const figureRef = useRef(null);
  const slug = repoSlug(tool);
  const study = studies[slug];

  if (!study) {
    return (
      <div className="case" style={hueStyle(tool)}>
        <ProjectCard project={tool} variant="feature" expanded />
        <Related tool={tool} />
      </div>
    );
  }

  const readme = key =>
    study.readme && study.readme[key]
      ? `${repoUrl(tool)}${study.readme[key]}`
      : "";

  return (
    <div className="case" style={hueStyle(tool)}>
      <p className="case__meta">
        <span className="project-card__badge">{statusLabel(tool)}</span>
        {hasAnatomy(slug) ? (
          <a className="project-card__view" href={anatomyHref(slug)}>
            <IconLayers />
            Architecture
            <span className="visually-hidden"> of {tool.projectName}</span>
          </a>
        ) : null}
      </p>
      <p className="case__tagline">{tool.tagline}</p>

      <div className="case__hero">
        <button
          type="button"
          className="project-card__zoom"
          onClick={() => figureRef.current.showModal()}
          aria-label={`Enlarge the ${tool.projectName} figure`}
        >
          <img
            src={tool.image}
            alt={tool.imageAlt || ""}
            width="800"
            height="450"
            decoding="async"
          />
        </button>
      </div>
      <FigureDialog ref={figureRef} project={tool} />

      <p className="case__headline">
        <span className="emoji-chip case__chip" aria-hidden="true">
          {tool.emoji}
        </span>
        {tool.headline}
      </p>

      <Section id="problem" title="Problem" source={readme("problem")}>
        <Paragraphs items={study.problem} />
      </Section>
      <Section id="approach" title="Approach" source={readme("approach")}>
        <Paragraphs items={study.approach} />
      </Section>
      <Section id="result" title="Result" source={readme("result")}>
        {tool.compare || tool.score ? (
          <div className="case__figure">
            <CompareBars compare={tool.compare} score={tool.score} />
          </div>
        ) : null}
        <Paragraphs items={study.result} />
      </Section>
      <Section id="limits" title="Limits" source={readme("limits")}>
        <Paragraphs items={[tool.limits, ...(study.limits || [])]} />
      </Section>
      {study.buildsOn ? (
        <Section id="builds-on" title="Builds on" source={readme("buildsOn")}>
          <Paragraphs items={study.buildsOn} />
        </Section>
      ) : null}
      {tool.verify ? <Verify tool={tool} slug={slug} /> : null}

      <ul className="project-card__links case__links">
        {(tool.footerLink || []).map(link => (
          <li key={link.url}>
            <External
              href={link.url}
              data-goatcounter-click={clickName(link, slug)}
            >
              {link.name}
            </External>
          </li>
        ))}
      </ul>
      <Related tool={tool} />
    </div>
  );
}
