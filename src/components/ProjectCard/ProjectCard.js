import React, {useEffect, useRef, useState} from "react";
import CompareBars from "../CompareBars/CompareBars";
import {IconArrowUpRight, IconExpand, IconLayers} from "../Icons/Icons";
import {anatomyHref, hasAnatomy} from "../../utils/anatomy";
import {
  clickName,
  hueStyle,
  repoSlug,
  splitStack,
  statusLabel
} from "../../utils/projects";
import "./ProjectCard.scss";

// variant "feature": full-width image on top (the flagship tool, and a tool's
// own page). variant "compact": the two-column grid. Tools in the grid show
// their result as a table (CompareBars) instead of the image; prototypes and
// labs keep the image, which phones hide behind "View figure".
// href links the name to the tool's page. expanded shows the whole summary
// and drops the name, which is already the page heading (tool pages);
// otherwise the summary is clamped to three lines with a More toggle.
// The image opens full size in a native <dialog> (focus trap and Esc built in).

// The full-size figure; open it with ref.current.showModal(). A click on the
// backdrop closes it. Also used by the tool pages.
export const FigureDialog = React.forwardRef(function FigureDialog(
  {project},
  ref
) {
  return (
    <dialog
      ref={ref}
      className="figure-dialog"
      aria-label={`${project.projectName} figure`}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <img
        src={project.image}
        alt={project.imageAlt || ""}
        width="800"
        height="450"
        loading="lazy"
      />
      <form method="dialog">
        <button className="btn figure-dialog__close">Close</button>
      </form>
    </dialog>
  );
});

export default function ProjectCard({
  project,
  variant = "compact",
  href,
  expanded = false
}) {
  const {stack, text} = splitStack(project.projectDesc);
  const textRef = useRef(null);
  const figureRef = useRef(null);
  const [clamped, setClamped] = useState(false);
  const [open, setOpen] = useState(false);
  const textId = `desc-${project.projectName
    .replace(/\W+/g, "-")
    .toLowerCase()}`;
  const isTool = project.kind === "tool";
  // Grid tool cards: the comparison table takes the image's place.
  const chart = isTool && variant === "compact";
  const hasTable = chart && Boolean(project.compare || project.score);
  const openFigure = () => figureRef.current.showModal();

  // ponytail: measured once on mount; a resize that changes the overflow
  // keeps the first answer until the next visit.
  useEffect(() => {
    const node = textRef.current;
    if (!expanded && node) {
      setClamped(node.scrollHeight > node.clientHeight + 1);
    }
  }, [expanded]);

  const image = project.image ? (
    <img
      src={project.image}
      alt={project.imageAlt || ""}
      width="800"
      height="450"
      loading={expanded || variant === "feature" ? "eager" : "lazy"}
      decoding="async"
    />
  ) : null;

  let media = null;
  if (hasTable) {
    media = (
      <div className="project-card__figure">
        <CompareBars compare={project.compare} score={project.score} />
      </div>
    );
  } else if (image && !chart) {
    media = (
      <div className="project-card__media">
        <button
          type="button"
          className="project-card__zoom"
          onClick={openFigure}
          aria-label={`Enlarge the ${project.projectName} figure`}
        >
          {image}
        </button>
      </div>
    );
  }

  // Grid cards only: always on tool cards, phones only on prototypes and labs.
  const viewFigure =
    image && variant === "compact" ? (
      <li className={chart ? undefined : "project-card__view-item--phone"}>
        <button
          type="button"
          className="project-card__view"
          onClick={openFigure}
        >
          <IconExpand />
          View figure
          <span className="visually-hidden"> for {project.projectName}</span>
        </button>
      </li>
    ) : null;
  // Every project with an architecture diagram, at every width.
  const slug = repoSlug(project);
  const anatomy = hasAnatomy(slug) ? (
    <li>
      <a className="project-card__view" href={anatomyHref(slug)}>
        <IconLayers />
        Architecture
        <span className="visually-hidden"> of {project.projectName}</span>
      </a>
    </li>
  ) : null;
  const links = project.footerLink || [];

  return (
    <article
      data-spotlight=""
      className={`project-card project-card--${variant}${
        isTool ? " project-card--tool" : ""
      }`}
      style={hueStyle(project)}
    >
      {media}
      {image ? <FigureDialog ref={figureRef} project={project} /> : null}
      <div className="project-card__body">
        <span className="project-card__badge">{statusLabel(project)}</span>
        {expanded ? null : (
          <h3 className="project-card__name">
            {isTool && project.emoji ? (
              <span
                className="emoji-chip project-card__chip"
                aria-hidden="true"
              >
                {project.emoji}
              </span>
            ) : null}
            {href ? (
              <a href={href}>{project.projectName}</a>
            ) : (
              project.projectName
            )}
          </h3>
        )}
        {project.tagline ? (
          <p className="project-card__tagline">{project.tagline}</p>
        ) : null}
        {/* The table already states the headline's numbers. */}
        {project.headline && !hasTable ? (
          <p className="project-card__headline">{project.headline}</p>
        ) : null}
        {/* Grid tool cards: the table and tagline carry it; the tool page has
            the full text. */}
        {chart ? null : (
          <p
            ref={textRef}
            id={textId}
            className={
              !expanded && !open
                ? "project-card__text project-card__text--clamp"
                : "project-card__text"
            }
          >
            {text}
          </p>
        )}
        {clamped ? (
          <button
            type="button"
            className="project-card__more"
            aria-expanded={open}
            aria-controls={textId}
            onClick={() => setOpen(!open)}
          >
            {open ? "Less" : "More"}
            <span className="visually-hidden">
              {" "}
              about {project.projectName}
            </span>
          </button>
        ) : null}
        {project.limits ? (
          <p className="project-card__limits">
            <span className="project-card__limits-label">Limits</span>{" "}
            {project.limits}
          </p>
        ) : null}
        {stack.length > 0 ? (
          <ul className="chip-list project-card__stack" aria-label="Stack">
            {stack.map(item => (
              <li className="chip" key={item}>
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {links.length > 0 || viewFigure || anatomy ? (
          <ul className="project-card__links">
            {links.map(link => (
              <li key={link.url}>
                <a
                  className="text-link"
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-goatcounter-click={clickName(link, slug)}
                >
                  {link.name}
                  <IconArrowUpRight />
                  <span className="visually-hidden">
                    {" "}
                    ({project.projectName}, opens in a new tab)
                  </span>
                </a>
              </li>
            ))}
            {viewFigure}
            {anatomy}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
