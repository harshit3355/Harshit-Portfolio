import React from "react";
import {
  blogSection,
  articles,
  bigProjects,
  socialMediaLinks
} from "../../portfolio";
import {repoSlug, hueStyle} from "../../utils/projects";
import "./Blog.scss";

// Netlify's build sets this (netlify.toml); a local build uses the time now.
const BUILD_TIME = process.env.REACT_APP_BUILD_TIME || new Date().toISOString();
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

// Published by build time, newest first (scripts/prerender.js: same rule).
const POSTS = articles
  .filter(
    a => a.url && Date.parse(a.publishAt || a.date) <= Date.parse(BUILD_TIME)
  )
  .sort((a, b) => (a.date < b.date ? 1 : -1));

const TOOLS = bigProjects.projects.filter(p => p.kind === "tool");

// "2026-12-05" -> "5 Dec 2026"
const formatDay = date => {
  const [y, m, d] = date.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

// "About: <repo>": a DevOps tool links its page, in the tool's colour;
// any other repo links GitHub.
function RepoChip({repo}) {
  const tool = TOOLS.find(p => repoSlug(p) === repo);
  return tool ? (
    <a
      className="post__chip post__chip--tool"
      href={`/projects/${repo}/`}
      style={hueStyle(tool)}
    >
      About: {repo}
    </a>
  ) : (
    <a
      className="post__chip"
      href={`https://github.com/harshit3355/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      About: {repo}
      <span className="visually-hidden"> (GitHub, opens in a new tab)</span>
    </a>
  );
}

export default function Blog() {
  return (
    <div className="blog">
      <p className="lead">{blogSection.subtitle}</p>
      <p className="lead">
        Also on{" "}
        <a
          href={socialMediaLinks.devto}
          target="_blank"
          rel="me noopener noreferrer"
        >
          dev.to
        </a>{" "}
        and{" "}
        <a
          href={socialMediaLinks.hashnode}
          target="_blank"
          rel="me noopener noreferrer"
        >
          Hashnode
        </a>
        .
      </p>
      <ul className="posts">
        {POSTS.map(post => (
          <li className="post" key={post.url}>
            <div className="post__head">
              <a
                className="post__title"
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {post.title}
                <span className="visually-hidden">
                  {" "}
                  (Medium, opens in a new tab)
                </span>
              </a>
              <time className="post__date" dateTime={post.date}>
                {formatDay(post.date)}
              </time>
            </div>
            {post.repo ? <RepoChip repo={post.repo} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
