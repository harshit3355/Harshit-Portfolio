import React from "react";

// Small helpers over bigProjects (src/portfolio.js), shared by the project
// cards, the terminal and the search palette.

// projectDesc starts with the stack, e.g. "Go · Argo Rollouts · kind. An
// Argo Rollouts metric plugin ...". Split it into stack items and the text.
export function splitStack(desc) {
  const end = desc.indexOf(". ");
  const head = end > 0 ? desc.slice(0, end) : "";
  if (!head.includes(" · ")) {
    return {stack: [], text: desc};
  }
  return {
    stack: head.split(" · ").map(item => item.trim()),
    text: desc.slice(end + 2)
  };
}

// The repository link: the footer link that points at a repo root.
export function repoUrl(project) {
  const links = project.footerLink || [];
  const repo = links.find(link =>
    /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(link.url)
  );
  return repo ? repo.url : links.length > 0 ? links[0].url : "";
}

// "https://github.com/harshit3355/policy-synapse" -> "policy-synapse"
export function repoSlug(project) {
  const url = repoUrl(project);
  const slug = url.replace(/\/$/, "").split("/").pop();
  return slug || project.projectName.toLowerCase().replace(/\s+/g, "-");
}

// "v0.1.0" from a ".../releases/tag/v0.1.0" footer link, else "".
export function releaseVersion(project) {
  const release = (project.footerLink || []).find(link =>
    /\/releases\/tag\//.test(link.url)
  );
  return release ? release.url.split("/tag/").pop() : "";
}

const KIND_STATUS = {
  tool: "Source available",
  prototype: "Research prototype",
  lab: "Lab project"
};

// Badge text: "Released v0.1.0 · Apache-2.0", "Source available · All
// rights reserved", "Research prototype · MIT", "Lab project".
export function statusLabel(project) {
  const version = releaseVersion(project);
  return [
    version ? `Released ${version}` : KIND_STATUS[project.kind],
    project.license
  ]
    .filter(Boolean)
    .join(" · ");
}

// A tool's colour for the element that shows it: style={hueStyle(project)}.
export const hueStyle = project =>
  project && project.hue
    ? {"--tool-hue": `var(--hue-${project.hue})`}
    : undefined;

// The avatar saved for an upstream project: "argoproj/argo-cd" ->
// src/assets/oss/argoproj.webp. 56px on white (2x the 28px Open source
// avatar), at most 1.4 KB each. WebP is served as a file, not inlined
// into the main bundle.
export const avatarFor = repo =>
  require(`../assets/oss/${repo.split("/")[0]}.webp`);

// "`argocd login` rejects ..." -> <code>argocd login</code> rejects ...
export const withCode = text =>
  text
    .split("`")
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part));

// GoatCounter click name for a project link: release-, writeup- or repo-<slug>.
export const clickName = (link, slug) =>
  /\/releases\//.test(link.url)
    ? `release-${slug}`
    : /medium\.com/.test(link.url)
    ? `writeup-${slug}`
    : `repo-${slug}`;
