import React, {Suspense, useCallback, useEffect, useRef, useState} from "react";
import {flushSync} from "react-dom";
import ProfileHeader from "../components/ProfileHeader/ProfileHeader";
import SideNav from "../components/SideNav/SideNav";
import PagePanel from "../components/PagePanel/PagePanel";
import Backdrop from "../components/Backdrop/Backdrop";
import CommandPalette from "../components/CommandPalette/CommandPalette";
import {
  IconUser,
  IconGrid,
  IconDocument,
  IconPen,
  IconMail,
  IconTerminal,
  IconPullRequest
} from "../components/Icons/Icons";
import About from "../pages/About/About";
import Projects, {findTool} from "../pages/Projects/Projects";
import OpenSource from "../pages/OpenSource/OpenSource";
import Resume from "../pages/Resume/Resume";
import Blog from "../pages/Blog/Blog";
import Terminal from "../pages/Terminal/Terminal";
import Contact from "../pages/Contact/Contact";
import useRoute, {prefersReducedMotion} from "../hooks/useRoute";
import {useLocalStorage} from "../hooks/useLocalStorage";
import {ANATOMY, anatomyHref, hasAnatomy, loadAnatomy} from "../utils/anatomy";
import {
  greeting,
  bigProjects,
  blogSection,
  resumeSection,
  seoPages,
  analytics
} from "../portfolio";
import "./Main.scss";

// nav: false keeps a page out of the menu; it stays in the search palette.
const PAGES = [
  {
    id: "about",
    label: "About",
    title: greeting.username,
    Icon: IconUser,
    Page: About
  },
  {
    id: "projects",
    label: "Projects",
    title: "Projects",
    Icon: IconGrid,
    Page: Projects,
    hidden: !bigProjects.display
  },
  {
    id: "open-source",
    label: "Open source",
    title: "Open source",
    Icon: IconPullRequest,
    Page: OpenSource
  },
  {
    id: "resume",
    label: "Resume",
    title: "Resume",
    Icon: IconDocument,
    Page: Resume,
    hidden: !resumeSection.display
  },
  {
    id: "blog",
    label: "Writing",
    title: "Writing",
    Icon: IconPen,
    Page: Blog,
    hidden: !blogSection.display
  },
  {
    id: "contact",
    label: "Contact",
    title: "Contact",
    Icon: IconMail,
    Page: Contact
  },
  {
    id: "terminal",
    label: "Terminal",
    title: "Terminal",
    Icon: IconTerminal,
    Page: Terminal,
    nav: false
  }
].filter(page => !page.hidden);
const NAV_PAGES = PAGES.filter(page => page.nav !== false);

// The anatomy drawer loads on demand (its own chunk).
const Anatomy = React.lazy(loadAnatomy);
const readAnatomy = () => {
  const match = /^#anatomy-([\w-]+)$/.exec(window.location.hash);
  return match && ANATOMY.includes(match[1]) ? match[1] : null;
};
const setAnatomyHash = repo =>
  window.history.replaceState(
    window.history.state,
    "",
    `${window.location.pathname}${window.location.search}${
      repo ? `#anatomy-${repo}` : ""
    }`
  );

const NotFound = () => (
  <p className="lead">
    This page does not exist.{" "}
    <a className="text-link" href="/">
      Go to the About page
    </a>
    .
  </p>
);
const NOT_FOUND = {
  id: "404",
  label: "Page not found",
  title: "Page not found",
  Page: NotFound
};

// GoatCounter: count the current path and bind data-goatcounter-click on the
// new page's links. A no-op until count.js has loaded (or when it is off).
const countPage = () => {
  const gc = window.goatcounter;
  if (gc && gc.count) {
    gc.count({path: window.location.pathname});
    if (gc.bind_events) gc.bind_events();
  }
};

const isTyping = target =>
  target &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

// Dark unless the visitor's system asks for light; a toggle is remembered.
const prefersLight = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-color-scheme: light)").matches;

export default function Main() {
  const route = useRoute();
  const [isDark, setIsDark] = useLocalStorage("isDark", !prefersLight());
  const [motionPaused, setMotionPaused] = useLocalStorage(
    "motionPaused",
    false
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const titleRef = useRef(null);
  const paletteTrigger = useRef(null);
  const firstRender = useRef(true);
  // Anatomy drawer: the open project (or null), kept in the URL hash.
  const [anatomy, setAnatomy] = useState(readAnatomy);
  const anatomyOpener = useRef(null);

  const page = PAGES.find(p => p.id === (route.page || "about")) || NOT_FOUND;
  // /projects/<repo>/ shows one tool, with its name as the page heading.
  const tool = page.id === "projects" ? findTool(route.sub) : null;
  // Breadcrumb: the URL path, not the nav label (Writing is ~/blog).
  const path = tool
    ? ["projects", route.sub]
    : page.id === "about"
    ? []
    : [page.id === "404" ? route.page : page.id];

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );
  }, [isDark]);

  useEffect(() => {
    const seo = seoPages[page.id];
    document.title = tool
      ? tool.seoTitle || `${tool.projectName} | ${greeting.username}`
      : seo
      ? seo.title
      : `${page.label} | ${greeting.username}`;
    // On a page change (not the first load) start at the top and move focus
    // to the new heading, so keyboard and screen reader users land on it.
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    if (titleRef.current) {
      titleRef.current.focus({preventScroll: true});
    }
  }, [page, tool]);

  // Analytics: off while analytics.goatcounter is empty (no script, no
  // request). no_onload stops count.js counting by itself; it counts the
  // landing page in onload and each route change below.
  useEffect(() => {
    if (!analytics.goatcounter) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://gc.zgo.at/count.js";
    script.dataset.goatcounter = `https://${analytics.goatcounter}.goatcounter.com/count`;
    script.dataset.goatcounterSettings = JSON.stringify({no_onload: true});
    script.onload = countPage;
    document.body.appendChild(script);
  }, []);

  useEffect(countPage, [route.page, route.sub]);

  // Spotlight: cards with data-spotlight light up under the pointer (mouse
  // and pen only; touch has no hover).
  useEffect(() => {
    if (
      typeof window.matchMedia !== "function" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return undefined;
    }
    const onMove = event => {
      const el =
        event.target.closest && event.target.closest("[data-spotlight]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - r.left}px`);
      el.style.setProperty("--my", `${event.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, {passive: true});
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  // Any "#anatomy-<repo>" link opens the drawer in place (no history entry);
  // hover or focus on one loads the drawer early. A typed hash works too.
  useEffect(() => {
    const anatomyLink = event =>
      event.target.closest && event.target.closest('a[href^="#anatomy-"]');
    const onClick = event => {
      const link = anatomyLink(event);
      const repo = link && link.getAttribute("href").slice(9);
      if (
        !repo ||
        !ANATOMY.includes(repo) ||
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
      anatomyOpener.current = link;
      setAnatomyHash(repo);
      setAnatomy(repo);
    };
    const onHash = () => {
      const repo = readAnatomy();
      if (repo) setAnatomy(repo);
    };
    const prefetch = event => {
      if (anatomyLink(event)) loadAnatomy();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", prefetch, {passive: true});
    document.addEventListener("focusin", prefetch);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", prefetch);
      document.removeEventListener("focusin", prefetch);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const selectAnatomy = useCallback(repo => {
    setAnatomyHash(repo);
    setAnatomy(repo);
  }, []);

  // Back to the link that opened it (not the background caption, which is
  // hidden from assistive tech).
  const closeAnatomy = useCallback(() => {
    setAnatomyHash(null);
    setAnatomy(null);
    const opener = anatomyOpener.current;
    anatomyOpener.current = null;
    if (
      opener &&
      document.body.contains(opener) &&
      !opener.closest('[aria-hidden="true"]')
    ) {
      opener.focus();
    }
  }, []);

  const openPalette = useCallback(() => {
    paletteTrigger.current = document.activeElement;
    setPaletteOpen(true);
  }, []);

  // `navigated`: the palette changed the page, so focus stays on the new
  // heading instead of going back to the trigger.
  const closePalette = useCallback(navigated => {
    setPaletteOpen(false);
    const trigger = paletteTrigger.current;
    if (navigated === true) {
      return;
    }
    window.requestAnimationFrame(() => {
      if (trigger && document.body.contains(trigger)) {
        trigger.focus();
      }
    });
  }, []);

  // Ctrl+K / Cmd+K anywhere, "/" when not typing in a field.
  useEffect(() => {
    const onKeyDown = event => {
      const key = event.key.toLowerCase();
      if (key === "k" && (event.ctrlKey || event.metaKey) && !event.altKey) {
        event.preventDefault();
        if (!paletteOpen) {
          openPalette();
        }
        return;
      }
      if (event.key === "/" && !paletteOpen && !isTyping(event.target)) {
        event.preventDefault();
        openPalette();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [paletteOpen, openPalette]);

  const skipToContent = event => {
    event.preventDefault();
    if (titleRef.current) {
      titleRef.current.focus();
    }
  };

  // The new theme grows as a circle from the pointer; a keyboard press (no
  // pointer position) grows it from the top-right corner.
  const toggleTheme = event => {
    const next = !isDark;
    const html = document.documentElement;
    const apply = () => {
      html.setAttribute("data-theme", next ? "dark" : "light");
      flushSync(() => setIsDark(next));
    };
    if (!document.startViewTransition || prefersReducedMotion()) {
      apply();
      return;
    }
    if (event && event.detail > 0) {
      html.style.setProperty("--tx", `${event.clientX}px`);
      html.style.setProperty("--ty", `${event.clientY}px`);
    } else {
      html.style.removeProperty("--tx");
      html.style.removeProperty("--ty");
    }
    html.classList.add("theme-switch");
    document
      .startViewTransition(apply)
      .finished.finally(() => html.classList.remove("theme-switch"));
  };
  const {Page} = page;

  return (
    <div className="app">
      <Backdrop isDark={isDark} paused={motionPaused} />
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>
      <div className="shell">
        <div className="shell__header">
          <ProfileHeader
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onOpenPalette={openPalette}
          />
        </div>
        <div className="shell__nav">
          <SideNav
            pages={NAV_PAGES}
            activeId={page.id}
            isDark={isDark}
            onToggleTheme={toggleTheme}
            onOpenPalette={openPalette}
            motionPaused={motionPaused}
            onToggleMotion={() => setMotionPaused(paused => !paused)}
            anatomyHref={anatomyHref(
              tool && hasAnatomy(route.sub) ? route.sub : null
            )}
          />
        </div>
        <main className="shell__main" id="main">
          <PagePanel
            key={tool ? route.sub : page.id}
            title={tool ? tool.projectName : page.title}
            titleRef={titleRef}
            path={path}
          >
            <Page route={route} />
          </PagePanel>
        </main>
        <footer className="shell__footer">
          <p className="shell__footer-alt">
            Prefer a shell?{" "}
            <a className="text-link" href="/terminal/">
              Try the terminal
            </a>
          </p>
        </footer>
      </div>
      {paletteOpen ? (
        <CommandPalette pages={PAGES} onClose={closePalette} />
      ) : null}
      {anatomy ? (
        <Suspense fallback={null}>
          <Anatomy
            repo={anatomy}
            onSelect={selectAnatomy}
            onClose={closeAnatomy}
            paused={motionPaused}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
