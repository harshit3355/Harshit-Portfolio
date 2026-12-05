import React from "react";
import {IconArrowUpRight, IconGitMerge} from "../../components/Icons/Icons";
import {avatarFor, withCode} from "../../utils/projects";
import {upstreamContributions} from "../../portfolio";
import "./OpenSource.scss";

const External = ({href, children}) => (
  <a
    className="text-link"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
  >
    {children}
    <IconArrowUpRight />
    <span className="visually-hidden"> (opens in a new tab)</span>
  </a>
);

function PullRequest({pr}) {
  const prUrl = `https://github.com/${pr.repo}/pull/${pr.number}`;
  return (
    <li className="oss__row" data-spotlight="">
      <div className="oss__head">
        <img
          className="oss__avatar"
          src={avatarFor(pr.repo)}
          alt=""
          width="28"
          height="28"
        />
        <h3 className="oss__project">{pr.project}</h3>
        <span className="oss__merged">
          <IconGitMerge size={12} />
          Merged
        </span>
        <span className="mono-label oss__month">{pr.merged}</span>
      </div>
      <p className="oss__change">{withCode(pr.change)}</p>
      {pr.issue ? (
        <p className="oss__links">
          Reported in{" "}
          <External href={`https://github.com/${pr.repo}/issues/${pr.issue}`}>
            #{pr.issue}
          </External>{" "}
          · fixed in <External href={prUrl}>#{pr.number}</External>
        </p>
      ) : (
        <External href={prUrl}>
          {pr.repo}#{pr.number}
        </External>
      )}
    </li>
  );
}

// Merged upstream pull requests, grouped by topic (one h2 per group, in the
// order of the list in portfolio.js).
export default function OpenSource() {
  const {subtitle, pullRequests, total, fullListUrl} = upstreamContributions;
  const groups = [...new Set(pullRequests.map(pr => pr.group))];
  return (
    <div className="oss">
      <p className="lead">{subtitle}</p>
      {groups.map(group => (
        <section
          key={group}
          aria-labelledby={`oss-${group.replace(/\W+/g, "-")}`}
        >
          <h2
            className="section-title"
            id={`oss-${group.replace(/\W+/g, "-")}`}
          >
            {group}
          </h2>
          <ul className="oss__list">
            {pullRequests
              .filter(pr => pr.group === group)
              .map(pr => (
                <PullRequest pr={pr} key={`${pr.repo}#${pr.number}`} />
              ))}
          </ul>
        </section>
      ))}
      <p className="oss__total">
        {total}. <External href={fullListUrl}>The full list</External>
      </p>
    </div>
  );
}
