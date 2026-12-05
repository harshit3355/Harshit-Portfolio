import React, {useEffect, useRef, useState} from "react";
import {replaceSubRoute} from "../../hooks/useRoute";
import "./SegmentedTabs.scss";

// Active tab kept in the URL: "/resume/education/" opens Education, anything
// else the first tab. route is a new object on every URL change, so a link
// to another tab while the page is open updates it too.
export function useTabRoute(page, tabs, route) {
  const fromSub = sub => (tabs.some(tab => tab.id === sub) ? sub : tabs[0].id);
  const [active, setActive] = useState(() => fromSub(route.sub));

  useEffect(() => {
    setActive(tabs.some(tab => tab.id === route.sub) ? route.sub : tabs[0].id);
  }, [route, tabs]);

  const select = id => {
    setActive(id);
    replaceSubRoute(page, id === tabs[0].id ? "" : id);
  };
  return [active, select];
}

// Segmented control following the WAI-ARIA tabs pattern: arrow keys, Home and
// End move between tabs; only the selected tab is in the Tab order.
// tabs: [{id, label, short?, heading?}]. `short` replaces the label on narrow
// screens; `heading` (default: label) titles the panel for screen readers.
export default function SegmentedTabs({
  idPrefix,
  label,
  tabs,
  active,
  onChange,
  children
}) {
  const refs = useRef({});
  const current = tabs.find(tab => tab.id === active) || tabs[0];

  const select = (id, focus) => {
    onChange(id);
    if (focus && refs.current[id]) {
      refs.current[id].focus();
    }
  };

  const onKeyDown = event => {
    const index = tabs.findIndex(tab => tab.id === active);
    let next = null;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next !== null) {
      event.preventDefault();
      select(tabs[next].id, true);
    }
  };

  return (
    <div className="segmented">
      <div
        className="segmented__list"
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
      >
        {tabs.map(tab => {
          const selected = tab.id === active;
          return (
            <button
              key={tab.id}
              ref={node => {
                refs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${tab.id}`}
              className="segmented__tab"
              aria-selected={selected}
              // Only the shown panel exists, so only its tab points at it.
              aria-controls={
                selected ? `${idPrefix}-panel-${tab.id}` : undefined
              }
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.id, false)}
            >
              {tab.short ? (
                <>
                  <span className="segmented__full">{tab.label}</span>
                  <span className="segmented__short">{tab.short}</span>
                </>
              ) : (
                tab.label
              )}
            </button>
          );
        })}
      </div>
      <div
        className="segmented__panel"
        role="tabpanel"
        id={`${idPrefix}-panel-${active}`}
        aria-labelledby={`${idPrefix}-tab-${active}`}
        tabIndex={0}
      >
        <h2 className="visually-hidden">{current.heading || current.label}</h2>
        {children}
      </div>
    </div>
  );
}
