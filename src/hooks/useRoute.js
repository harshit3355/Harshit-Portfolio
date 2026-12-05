import {useEffect, useRef, useState} from "react";
import {flushSync} from "react-dom";

// Anchors from the old single-page layout, so shared links such as
// /#projects still open the right page.
const OLD_ANCHORS = {
  greeting: "about",
  skills: "resume/skills",
  experience: "resume",
  education: "resume/education",
  achievements: "resume/certifications",
  resume: "resume",
  projects: "projects",
  blogs: "blog",
  contact: "contact"
};

// Sections that moved off About (public/_redirects has the same 301s).
const MOVED = {
  "/about/certs/": "/resume/certifications/",
  "/about/stats/": "/",
  "/about/scope/": "/resume/skills/"
};

// Old links (/#/projects, /#skills) move onto their path (/projects/,
// /resume/skills/). In-page anchors such as #main are left alone.
function upgradeUrl() {
  const hash = window.location.hash.replace(/^#/, "");
  const path = hash.startsWith("/") ? hash : OLD_ANCHORS[hash];
  if (hash && path !== undefined) {
    const clean = path.replace(/^\/+|\/+$/g, "");
    window.history.replaceState(
      null,
      "",
      clean && clean !== "about" ? `/${clean}/` : "/"
    );
  }
  const current = window.location.pathname.replace(/\/?$/, "/").toLowerCase();
  if (MOVED[current]) {
    window.history.replaceState(null, "", MOVED[current]);
  }
}

// "/resume/education/" -> {page: "resume", sub: "education"}; "/" -> about.
export function readRoute() {
  const [page = "", sub = ""] = window.location.pathname
    .split("/")
    .filter(Boolean);
  return {page: page.toLowerCase(), sub: sub.toLowerCase()};
}

export const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Small path router: pages are /, /projects/, /projects/<repo>/, /resume/ ...
// Same-tab clicks on site links change the page without a reload; Back and
// Forward work through popstate.
export default function useRoute() {
  const [route, setRoute] = useState(() => {
    upgradeUrl();
    return readRoute();
  });
  const current = useRef(route);

  useEffect(() => {
    // A real page change cross-fades the panel (View Transitions API); without
    // the API, or with reduced motion, it changes at once.
    const sync = () => {
      upgradeUrl();
      const next = readRoute();
      const same =
        next.page === current.current.page && next.sub === current.current.sub;
      current.current = next;
      if (!same && document.startViewTransition && !prefersReducedMotion()) {
        document.startViewTransition(() => flushSync(() => setRoute(next)));
      } else if (!same) {
        // Render the new page after the click's paint, as the transition
        // does, so a big page doesn't hold the click (INP).
        requestAnimationFrame(() => setTimeout(() => setRoute(next)));
      } else {
        setRoute(next);
      }
    };
    const onClick = event => {
      const link = event.target.closest && event.target.closest('a[href^="/"]');
      if (
        !link ||
        link.target ||
        link.hasAttribute("download") ||
        link.pathname.startsWith("/static/") ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      if (link.pathname !== window.location.pathname) {
        window.history.pushState(null, "", link.pathname);
      }
      sync();
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return route;
}

// "about" -> "/", "projects" -> "/projects/"
export const pagePath = id => (id === "about" ? "/" : `/${id}/`);

// For code that changes the page (the search palette).
export function navigate(path) {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

// Change the tab in the URL without a history entry, so Back still leaves
// the page in one step. (About has no tabs, so page is never "about".)
export function replaceSubRoute(page, sub) {
  window.history.replaceState(null, "", sub ? `/${page}/${sub}/` : `/${page}/`);
}
