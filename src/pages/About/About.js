import React from "react";
import {repoSlug, hueStyle, avatarFor} from "../../utils/projects";
import {
  greeting,
  trackRecord,
  bigProjects,
  releases,
  achievementSection,
  upstreamContributions
} from "../../portfolio";
import "./About.scss";

const TOOLS = bigProjects.projects.filter(p => p.kind === "tool");
// The first three tools (the two releases lead the list in portfolio.js).
const FEATURED = TOOLS.slice(0, 3);
const toolNamed = name => TOOLS.find(p => repoSlug(p) === name);
// One logo per org, in list order: Argo CD has two merged PRs.
const ORGS = [
  ...new Map(
    upstreamContributions.pullRequests.map(pr => [
      pr.repo.split("/")[0],
      pr.repo
    ])
  )
];
// Logos per row: rows as even as possible, at most `max` to a row (12 fit
// the narrowest wide slot, 7 fit a 320px phone).
const perRow = max => Math.ceil(ORGS.length / Math.ceil(ORGS.length / max));
const AVATAR_COLS = {"--cols": perRow(12), "--cols-sm": perRow(7)};

// Hexagon outline for the certification tile (20px).
const HEX = "10,1.5 17.4,5.75 17.4,14.25 10,18.5 2.6,14.25 2.6,5.75";

// The picture under each tile's value. All of it is decoration: the value
// and label carry the meaning.
function TileVisual({id, value}) {
  if (id === "apps") {
    return (
      <span className="tile__squares">
        {Array.from({length: Number(value) || 0}, (_, i) => (
          <span key={i} />
        ))}
      </span>
    );
  }
  if (id === "rel") {
    return (
      <span className="tile__pills">
        {releases.items.map(r => {
          const tool = toolNamed(r.name);
          return (
            <span className="tile__pill" key={r.name} style={hueStyle(tool)}>
              {tool ? tool.emoji : ""} {r.version}
            </span>
          );
        })}
      </span>
    );
  }
  if (id === "up") {
    return (
      <span className="tile__avatars" style={AVATAR_COLS}>
        {ORGS.map(([org, repo], i) => (
          <img
            key={org}
            src={avatarFor(repo)}
            alt=""
            width="24"
            height="24"
            style={{"--i": i}}
          />
        ))}
      </span>
    );
  }
  if (id === "cert") {
    return (
      <span className="tile__hexes">
        {achievementSection.achievementsCards
          .filter(c => !c.course && !c.award)
          .map(c => (
            <svg key={c.title} viewBox="0 0 20 20" width="20" height="20">
              <polygon
                points={HEX}
                className={
                  /Associate/.test(c.title) && !/Foundations/.test(c.title)
                    ? "is-filled"
                    : ""
                }
              />
            </svg>
          ))}
      </span>
    );
  }
  return null;
}

// Track record: four linked tiles, each backed up by the page it opens.
function Track() {
  return (
    <ul className="track" aria-label={trackRecord.title}>
      {trackRecord.stats.map(stat => (
        <li key={stat.id} style={{gridArea: stat.id}}>
          <a
            className={`tile tile--${stat.id}`}
            href={stat.href}
            data-spotlight=""
          >
            <span
              className={
                stat.text ? "tile__value tile__value--text" : "tile__value"
              }
            >
              {stat.value}
            </span>
            <span className="tile__visual" aria-hidden="true">
              <TileVisual id={stat.id} value={stat.value} />
            </span>
            <span className="tile__label">{stat.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function SelectedTools() {
  return (
    <>
      <h2 className="section-title">Selected tools</h2>
      <ul className="picks">
        {FEATURED.map(p => (
          <li key={p.projectName} className="picks__row" style={hueStyle(p)}>
            <span className="picks__main">
              <span className="picks__head">
                <span className="emoji-chip" aria-hidden="true">
                  {p.emoji}
                </span>
                <a className="picks__name" href={`/projects/${repoSlug(p)}/`}>
                  {p.projectName}
                </a>
              </span>
              <span className="picks__tagline">{p.tagline}</span>
            </span>
            <span className="picks__result">{p.headline}</span>
          </li>
        ))}
      </ul>
      <p className="picks__all">
        <a className="text-link" href="/projects/">
          All {bigProjects.projects.length} projects{" "}
          <span aria-hidden="true">→</span>
        </a>
      </p>
    </>
  );
}

// One scroll: speciality, summary, track record, top tools. The areas of
// work live on Resume › Skills.
export default function About() {
  const meta = [greeting.location, greeting.experience].filter(Boolean);

  return (
    <div className="about">
      {greeting.speciality ? (
        <p className="about__speciality">{greeting.speciality}</p>
      ) : null}
      <p className="lead about__lead">{greeting.subTitle}</p>
      {meta.length > 0 ? (
        <p className="mono-label about__meta-line">{meta.join(" · ")}</p>
      ) : null}

      <Track />
      <SelectedTools />
    </div>
  );
}
