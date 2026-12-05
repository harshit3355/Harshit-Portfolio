import React from "react";
import "./PagePanel.scss";

// The rounded content panel: a breadcrumb of the URL path (~/projects/<repo>),
// the page title, then the page itself. path: the URL segments, [] on About.
export default function PagePanel({title, titleRef, path = [], children}) {
  const last = path.length - 1;
  return (
    <article className="panel" aria-labelledby="page-title">
      <header className="panel__head">
        <nav className="panel__path" aria-label="Breadcrumb">
          <a href="/" aria-current={path.length === 0 ? "page" : undefined}>
            ~
          </a>
          /
          {path.map((segment, i) =>
            i < last ? (
              <React.Fragment key={segment}>
                <a href={`/${path.slice(0, i + 1).join("/")}/`}>{segment}</a>/
              </React.Fragment>
            ) : (
              <span key={segment} aria-current="page">
                {segment}
              </span>
            )
          )}
        </nav>
        <h1
          className="panel__title"
          id="page-title"
          tabIndex={-1}
          ref={titleRef}
        >
          {title}
        </h1>
      </header>
      <div className="panel__body">{children}</div>
    </article>
  );
}
