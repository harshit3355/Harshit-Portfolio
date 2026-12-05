import React from "react";
import SocialLinks from "../SocialLinks/SocialLinks";
import DownloadCV from "../DownloadCV/DownloadCV";
import {IconMoon, IconSearch, IconSun} from "../Icons/Icons";
import {greeting, releases} from "../../portfolio";
import "./ProfileHeader.scss";

const [firstName, ...rest] = greeting.username.split(" ");
const lastName = rest.join(" ");

// Top card: photo, name and role, the released tools, CV and links. On phones
// it also carries the search and theme buttons (the sidebar has them on
// wider screens).
export default function ProfileHeader({isDark, onToggleTheme, onOpenPalette}) {
  return (
    <header className="profile">
      <a className="profile__id" href="/">
        <img
          className="profile__avatar"
          src={greeting.avatar}
          alt=""
          width="88"
          height="88"
        />
        <span className="profile__text">
          <span className="profile__name">
            <strong>{firstName}</strong> {lastName}
          </span>
          <span className="profile__role">{greeting.role}</span>
        </span>
      </a>

      {/* Each release: the name goes to its page here, the version to the
          GitHub release. Phones show the flagship row only (CSS; both rows
          stay in the page). */}
      {releases && releases.items.length > 0 ? (
        <div className="profile__releases">
          <p className="mono-label">Releases</p>
          <ul className="profile__release-list">
            {releases.items.map(release => (
              <li
                key={release.name}
                className={
                  release.flagship
                    ? "profile__release profile__release--flagship"
                    : "profile__release"
                }
              >
                <span className="profile__release-dot" aria-hidden="true" />
                <a
                  className="profile__release-name"
                  href={`/projects/${release.name}/`}
                >
                  {release.name}
                </a>
                <a
                  className="profile__release-version"
                  href={release.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {release.version}
                  <span className="visually-hidden">
                    {" "}
                    of {release.name}, released {release.date} (GitHub, opens in
                    a new tab)
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="profile__releases-caption">{releases.summary}</p>
        </div>
      ) : null}

      <div className="profile__actions">
        <DownloadCV className="profile__cv" />
        <SocialLinks />
      </div>

      <div className="profile__mobile-tools">
        <button
          type="button"
          className="profile__icon-btn"
          onClick={onOpenPalette}
          aria-label="Search"
        >
          <IconSearch />
        </button>
        <button
          type="button"
          className="profile__icon-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        >
          {isDark ? <IconSun /> : <IconMoon />}
        </button>
      </div>
    </header>
  );
}
