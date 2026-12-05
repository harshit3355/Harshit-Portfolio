import React, {useEffect, useMemo, useRef, useState} from "react";
import {IconClose, IconSearch} from "../Icons/Icons";
import {getSocialLinks} from "../SocialLinks/SocialLinks";
import {downloadCV, hasCV} from "../DownloadCV/DownloadCV";
import {navigate, pagePath} from "../../hooks/useRoute";
import {repoSlug, repoUrl, splitStack} from "../../utils/projects";
import {bigProjects, achievementSection, greeting} from "../../portfolio";
import "./CommandPalette.scss";

const openTab = url => window.open(url, "_blank", "noopener,noreferrer");

// Lower is better: the label starts with the query, then a word in the label
// does, then the label contains it, then the hint or keywords (a project's
// stack) do. -1: no match. "leet" puts LeetCode before Titan Fleet.
const rank = (item, q) => {
  const label = item.label.toLowerCase();
  if (label.startsWith(q)) return 0;
  if (label.split(/[\s\-·_/]+/).some(w => w.startsWith(q))) return 1;
  if (label.includes(q)) return 2;
  if (`${item.hint} ${item.keywords || ""}`.toLowerCase().includes(q)) return 3;
  return -1;
};

// Everything the palette can jump to. run() returns true when it changed the
// page (focus then goes to the new heading, not back to the trigger).
function buildItems(pages) {
  const go = path => () => {
    navigate(path);
    return true;
  };
  const items = pages.map(page => ({
    type: "Page",
    label: page.label,
    hint: pagePath(page.id),
    run: go(pagePath(page.id))
  }));
  if (bigProjects.display) {
    bigProjects.projects.forEach(project => {
      const url = repoUrl(project);
      if (url) {
        // Tools have their own page on the site; the rest open on GitHub.
        items.push({
          type: "Project",
          label: project.projectName,
          hint: project.headline || bigProjects.kindLabels[project.kind] || "",
          keywords: splitStack(project.projectDesc).stack.join(" "),
          run:
            project.kind === "tool"
              ? go(`/projects/${repoSlug(project)}/`)
              : () => openTab(url)
        });
      }
    });
  }
  if (achievementSection.display) {
    achievementSection.achievementsCards.forEach(card => {
      const link = card.footerLink && card.footerLink[0];
      if (link) {
        items.push({
          type: card.award ? "Award" : card.course ? "Course" : "Certification",
          label: card.title,
          hint: card.subtitle,
          run: () => openTab(link.url)
        });
      }
    });
  }
  getSocialLinks().forEach(link => {
    items.push({
      type: "Link",
      label: link.label,
      hint: link.text,
      run: () => {
        if (link.external) {
          openTab(link.href);
        } else {
          window.location.href = link.href;
        }
      }
    });
  });
  if (hasCV) {
    items.push({
      type: "Link",
      label: "Download CV",
      hint: greeting.resumeFileName,
      run: downloadCV
    });
  }
  return items.map((item, i) => ({...item, id: `palette-opt-${i}`}));
}

// Search dialog (Ctrl+K / Cmd+K / "/"): type to filter, arrow keys to move,
// Enter to open, Esc to close. Focus stays inside while it is open.
export default function CommandPalette({pages, onClose}) {
  const items = useMemo(() => buildItems(pages), [pages]);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const closeRef = useRef(null);

  const q = query.trim().toLowerCase();
  const results = q
    ? items
        .map(item => [rank(item, q), item])
        .filter(([r]) => r >= 0)
        .sort((a, b) => a[0] - b[0])
        .map(([, item]) => item)
    : items;
  const current = results[Math.min(active, results.length - 1)];

  useEffect(() => {
    inputRef.current.focus();
    const {overflow} = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const node = current && document.getElementById(current.id);
    if (node) {
      node.scrollIntoView({block: "nearest"});
    }
  }, [current]);

  const choose = item => {
    const navigated = item.run() === true;
    onClose(navigated);
  };

  const onKeyDown = event => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose(false);
    } else if (event.key === "Tab") {
      // Focus trap: the input and the close button.
      event.preventDefault();
      const next =
        document.activeElement === inputRef.current
          ? closeRef.current
          : inputRef.current;
      next.focus();
    } else if (event.target === inputRef.current && results.length > 0) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((active + step + results.length) % results.length);
      } else if (event.key === "Enter" && current) {
        event.preventDefault();
        choose(current);
      }
    }
  };

  return (
    // The overlay closes on a click outside the dialog (Esc does the same).
    <div
      className="palette"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose(false);
      }}
    >
      <div
        className="palette__dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        onKeyDown={onKeyDown}
      >
        <div className="palette__field">
          <IconSearch className="palette__icon" />
          <input
            ref={inputRef}
            className="palette__input"
            type="text"
            role="combobox"
            aria-label="Search pages, projects, certifications and links"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-autocomplete="list"
            aria-activedescendant={current ? current.id : undefined}
            placeholder="Search pages, projects, certifications, links"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              setActive(0);
            }}
            autoComplete="off"
            spellCheck="false"
          />
          <button
            ref={closeRef}
            type="button"
            className="palette__close"
            onClick={() => onClose(false)}
            aria-label="Close search"
          >
            <IconClose size={18} />
          </button>
        </div>
        <ul className="palette__list" id="palette-list" role="listbox">
          {results.map(item => (
            <li
              key={item.id}
              id={item.id}
              role="option"
              aria-selected={item === current}
              className={
                item === current
                  ? "palette__option palette__option--active"
                  : "palette__option"
              }
              onMouseDown={event => event.preventDefault()}
              onMouseMove={() => setActive(results.indexOf(item))}
              onClick={() => choose(item)}
            >
              <span className="palette__text">
                <span className="palette__label">{item.label}</span>
                {item.hint ? (
                  <span className="palette__hint">{item.hint}</span>
                ) : null}
              </span>
              <span className="palette__type">{item.type}</span>
            </li>
          ))}
        </ul>
        {results.length === 0 ? (
          <p className="palette__empty">No results for “{query}”.</p>
        ) : null}
        <p className="visually-hidden" role="status">
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
        <p className="palette__keys" aria-hidden="true">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </p>
      </div>
    </div>
  );
}
