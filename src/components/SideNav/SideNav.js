import React from "react";
import {
  IconLayers,
  IconMoon,
  IconPause,
  IconPlay,
  IconSearch,
  IconSun
} from "../Icons/Icons";
import "./SideNav.scss";

const IS_MAC =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const SHORTCUT_LABEL = IS_MAC ? "⌘K" : "Ctrl K";

// Page menu: a vertical list with search, anatomy, theme and the animation
// pause below on wide
// screens, a tab bar on phones (search and theme then live in the header
// card; the cards and tool pages open the anatomy drawer).
export default function SideNav({
  pages,
  activeId,
  isDark,
  onToggleTheme,
  onOpenPalette,
  anatomyHref,
  motionPaused,
  onToggleMotion
}) {
  return (
    <nav className="side-nav" aria-label="Pages">
      <ul className="side-nav__list">
        {pages.map(({id, label, Icon}) => {
          const active = id === activeId;
          return (
            <li key={id}>
              <a
                className={
                  active
                    ? "side-nav__link side-nav__link--active"
                    : "side-nav__link"
                }
                href={id === "about" ? "/" : `/${id}/`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="side-nav__icon" />
                <span>{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="side-nav__tools">
        <button
          type="button"
          className="side-nav__tool"
          onClick={onOpenPalette}
          aria-keyshortcuts={IS_MAC ? "Meta+K" : "Control+K"}
        >
          <IconSearch className="side-nav__icon" />
          <span>Search</span>
          <kbd className="side-nav__kbd" aria-hidden="true">
            {SHORTCUT_LABEL}
          </kbd>
        </button>
        <a className="side-nav__tool" href={anatomyHref}>
          <IconLayers className="side-nav__icon" />
          <span>Architecture</span>
        </a>
        <button
          type="button"
          className="side-nav__tool"
          onClick={onToggleTheme}
        >
          {isDark ? (
            <IconSun className="side-nav__icon" />
          ) : (
            <IconMoon className="side-nav__icon" />
          )}
          <span>{isDark ? "Light theme" : "Dark theme"}</span>
        </button>
        <button
          type="button"
          className="side-nav__tool"
          aria-pressed={Boolean(motionPaused)}
          onClick={onToggleMotion}
        >
          {motionPaused ? (
            <IconPlay className="side-nav__icon" />
          ) : (
            <IconPause className="side-nav__icon" />
          )}
          <span>Pause animation</span>
        </button>
      </div>
    </nav>
  );
}
