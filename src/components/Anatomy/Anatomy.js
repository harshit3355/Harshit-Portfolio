import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {IconArrowUpRight, IconChevronDown, IconClose} from "../Icons/Icons";
import DATA from "../../data/architecture.json";
import GLYPHS from "../../data/glyphs";
import "./Anatomy.scss";

// Architecture drawer: each project's architecture diagram, drawn from the
// Mermaid flowchart in its README (scripts/build-architecture.js lays them
// out into architecture.json, left to right and top to bottom). A native
// <dialog> that slides out of the side panel. A diagram opens fitted to the
// drawer; zooming in makes it pan (drag or the wheel; Ctrl + wheel zooms).
// Parts are buttons in rank order: hover or focus lights a part, its edges
// and neighbours; a press repeats its full label under the diagram.
// "Diagram as text" lists every edge.

const REPOS = Object.keys(DATA);
const GROUPS = [...new Set(REPOS.map(repo => DATA[repo].group))];
const KIND = {
  tool: "DevOps tool",
  prototype: "Research prototype",
  lab: "Lab project"
};
const PHONE = "(max-width: 699px)";
// A diagram that fits the width only below this opens at it instead,
// from the left, and pans sideways.
const MIN_OPEN = 0.7;
const isPhone = () =>
  typeof window.matchMedia === "function" && window.matchMedia(PHONE).matches;

// "Release root · approver-signed: env, sequence, run, commit"
const fullLabel = node => {
  const t = node.t || 1;
  return [node.lines.slice(0, t), node.lines.slice(t)]
    .map(part => part.join(" "))
    .filter(Boolean)
    .join(" · ");
};
const titleOf = node => node.lines.slice(0, node.t || 1).join(" ");

// d3's curveBasis through the layout's points, the end pulled back to the
// arrowhead's base. Returns [path, arrowhead points].
function edgePath(p, size) {
  const pts = [];
  for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]);
  const [ex, ey] = pts[pts.length - 1];
  const [px, py] = pts[pts.length - 2];
  const len = Math.hypot(ex - px, ey - py) || 1;
  const ux = (ex - px) / len;
  const uy = (ey - py) / len;
  const f = v => Math.round(v * 10) / 10;
  const bx = ex - ux * size;
  const by = ey - uy * size;
  const half = size * 0.55;
  const head = `${ex},${ey} ${f(bx - uy * half)},${f(by + ux * half)} ${f(
    bx + uy * half
  )},${f(by - ux * half)}`;
  pts[pts.length - 1] = [bx, by];

  let d = `M${pts[0][0]} ${pts[0][1]}`;
  if (pts.length === 2) return [`${d}L${f(bx)} ${f(by)}`, head];
  let [x0, y0] = pts[0];
  let [x1, y1] = pts[1];
  d += `L${f((5 * x0 + x1) / 6)} ${f((5 * y0 + y1) / 6)}`;
  const curve = (x, y) => {
    d += `C${f((2 * x0 + x1) / 3)} ${f((2 * y0 + y1) / 3)} ${f(
      (x0 + 2 * x1) / 3
    )} ${f((y0 + 2 * y1) / 3)} ${f((x0 + 4 * x1 + x) / 6)} ${f(
      (y0 + 4 * y1 + y) / 6
    )}`;
    [x0, y0, x1, y1] = [x1, y1, x, y];
  };
  pts.slice(2).forEach(([x, y]) => curve(x, y));
  curve(x1, y1);
  return [`${d}L${f(x1)} ${f(y1)}`, head];
}

// A part's outline, in its own box from (0, 0) to (w, h).
function Shape({shape, w, h}) {
  const cls = "arch-node__shape";
  if (shape === "diamond") {
    return (
      <polygon
        className={cls}
        points={`${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}`}
      />
    );
  }
  if (shape === "cyl") {
    const a = `A${w / 2} 6 0 0`;
    return (
      <path
        className={cls}
        d={`M0 6${a} 1 ${w} 6V${h - 6}${a} 1 0 ${h - 6}ZM0 6${a} 0 ${w} 6`}
      />
    );
  }
  if (shape === "doc") {
    return (
      <path
        className={cls}
        d={`M0 0H${w}V${h - 6}Q${w * 0.75} ${h + 4} ${w / 2} ${h - 6}T0 ${
          h - 6
        }Z`}
      />
    );
  }
  if (shape === "sub") {
    return (
      <path className={cls} d={`M0 0H${w}V${h}H0ZM7 0V${h}M${w - 7} 0V${h}`} />
    );
  }
  return (
    <rect
      className={cls}
      width={w}
      height={h}
      rx={shape === "pill" ? h / 2 : 8}
    />
  );
}

function Node({node, x, y, index, rank, state, onHot, onPick}) {
  const [w, h] = node.size;
  const t = node.t || 1;
  const glyph = node.glyph ? GLYPHS[node.glyph] : null;
  const centre = ((glyph ? 36 : 14) + w - 14) / 2;
  const dy = node.shape === "cyl" ? 3 : node.shape === "doc" ? -3 : 0;
  let lineY = h / 2 + dy - (17 * t + 14 * (node.lines.length - t)) / 2;
  return (
    <g
      className={`arch-node arch-node--${node.shape}${
        node.out ? " is-out" : ""
      }${state}`}
      transform={`translate(${x - w / 2} ${y - h / 2})`}
      style={{"--r": rank}}
      tabIndex="0"
      role="button"
      aria-label={fullLabel(node)}
      onMouseEnter={() => onHot(index)}
      onMouseLeave={() => onHot(null)}
      onFocus={() => onHot(index)}
      onBlur={() => onHot(null)}
      onClick={() => onPick(index)}
      onKeyDown={event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPick(index);
        }
      }}
    >
      {/* The intro moves this inner group: the outer one's transform
          attribute places the part. */}
      <g className="arch-node__in">
        <Shape shape={node.shape} w={w} h={h} />
        {glyph ? (
          <path
            d={glyph.path}
            fill={glyph.hex}
            transform={`translate(14 ${h / 2 + dy - 8}) scale(0.667)`}
          />
        ) : null}
        <text className="arch-node__text" textAnchor="middle">
          {node.lines.map((line, i) => {
            lineY += i < t ? 17 : 14;
            return (
              <tspan
                key={i}
                className={i < t ? "arch-node__title" : "arch-node__sub"}
                x={centre}
                y={lineY - 4}
              >
                {line}
              </tspan>
            );
          })}
        </text>
      </g>
    </g>
  );
}

// The intro (Anatomy.scss) plays once per mount, which is every project or
// direction change; any hover, focus or press ends it on the final frame.
// A part's rank is its step along the flow: the index of its centre among
// the distinct centres on the flow axis.
function Diagram({
  project,
  layout,
  tb,
  nodes,
  edges,
  hot,
  picked,
  paused,
  onHot,
  onPick
}) {
  const [intro, setIntro] = useState(!paused);
  const axis = nodes.map((_, i) => Math.round(layout.n[2 * i + (tb ? 1 : 0)]));
  const steps = [...new Set(axis)].sort((a, b) => a - b);
  const rank = axis.map(v => steps.indexOf(v));
  const hotNow = i => {
    if (i !== null) setIntro(false);
    onHot(i);
  };
  const pickNow = i => {
    setIntro(false);
    onPick(i);
  };
  const lit = new Set();
  if (hot !== null) {
    lit.add(hot);
    edges.forEach(e => {
      if (e.f === hot) lit.add(e.t);
      if (e.t === hot) lit.add(e.f);
    });
  }
  const state = on => (hot === null ? "" : on ? " is-lit" : " is-dim");
  return (
    <svg
      className={`arch${tb ? " arch--tb" : ""}${intro ? " is-intro" : ""}`}
      viewBox={`0 0 ${layout.w} ${layout.h}`}
      role="group"
      aria-label={`${project.name}: architecture, ${nodes.length} parts`}
    >
      <g aria-hidden="true">
        {(layout.g || []).map(({b, c, t}, i) => (
          <g key={i} className="arch-group">
            <rect
              className="arch-group__box"
              x={b[0]}
              y={b[1]}
              width={b[2]}
              height={b[3]}
              rx="10"
            />
            <rect
              className="arch-group__chip"
              x={c[0]}
              y={c[1]}
              width={c[2]}
              height={c[3]}
              rx="5"
            />
            <text>
              {t.map((line, k) => (
                <tspan key={k} x={c[0] + 7} y={c[1] + 13 + 13 * k}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}
        {edges.map((edge, i) => {
          const geo = layout.e[i];
          const [d, head] = edgePath(geo.p, edge.style === "thick" ? 9 : 7);
          const on = hot !== null && (edge.f === hot || edge.t === hot);
          const label = edge.label || [];
          return (
            <g
              key={i}
              className={`arch-edge${
                edge.style ? ` arch-edge--${edge.style}` : ""
              }${state(on)}`}
              style={{
                "--r": rank[edge.f],
                "--s": Math.max(1, rank[edge.t] - rank[edge.f])
              }}
            >
              {/* pathLength lets the intro draw a solid line; a dotted
                  one keeps its dash pattern and fades in instead. */}
              <path
                className="arch-edge__line"
                d={d}
                pathLength={edge.style === "dot" ? undefined : 1}
              />
              <path className="arch-edge__flow" d={d} />
              <path className="arch-edge__pulse" d={d} pathLength="1" />
              <polygon className="arch-edge__head" points={head} />
              {label.length ? (
                <g className="arch-edge__label">
                  <rect
                    x={geo.l[0] - edge.size[0] / 2}
                    y={geo.l[1] - edge.size[1] / 2}
                    width={edge.size[0]}
                    height={edge.size[1]}
                    rx="5"
                  />
                  <text textAnchor="middle">
                    {label.map((line, k) => (
                      <tspan
                        key={k}
                        x={geo.l[0]}
                        y={geo.l[1] - (label.length * 13) / 2 + 13 * k + 10}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}
      </g>
      {nodes.map((node, i) => (
        <Node
          key={i}
          node={node}
          x={layout.n[2 * i]}
          y={layout.n[2 * i + 1]}
          index={i}
          rank={rank[i]}
          state={`${state(lit.has(i))}${picked === i ? " is-picked" : ""}`}
          onHot={hotNow}
          onPick={pickNow}
        />
      ))}
    </svg>
  );
}

function Picker({repo, onSelect}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const toggleRef = useRef(null);
  const q = query.trim().toLowerCase();
  const shown = REPOS.filter(r => {
    const p = DATA[r];
    return `${r} ${p.name} ${p.group} ${p.summary}`.toLowerCase().includes(q);
  });
  const close = () => {
    setOpen(false);
    setQuery("");
    toggleRef.current.focus();
  };
  const choose = r => {
    onSelect(r);
    close();
  };
  return (
    <div className="arch-picker">
      <button
        ref={toggleRef}
        type="button"
        className="btn arch-picker__toggle"
        aria-expanded={open}
        aria-controls="arch-picker-panel"
        onClick={() => setOpen(!open)}
      >
        Browse {REPOS.length} projects
        <IconChevronDown />
      </button>
      {open ? (
        <div
          id="arch-picker-panel"
          className="arch-picker__panel"
          onKeyDown={event => {
            if (event.key === "Escape") {
              // Closes the list, not the drawer.
              event.preventDefault();
              event.stopPropagation();
              close();
            }
          }}
        >
          <label className="arch-picker__filter">
            <span className="visually-hidden">Filter projects</span>
            <input
              type="search"
              value={query}
              placeholder="Filter by name, group or summary"
              autoComplete="off"
              autoFocus
              onChange={event => setQuery(event.target.value)}
              onKeyDown={event => {
                if (event.key === "Enter" && shown.length) {
                  event.preventDefault();
                  choose(shown[0]);
                }
              }}
            />
          </label>
          <div className="arch-picker__groups">
            {GROUPS.map(group => {
              const repos = shown.filter(r => DATA[r].group === group);
              return repos.length ? (
                <div key={group} className="arch-picker__group">
                  <p id={`arch-group-${group}`}>{group}</p>
                  <ul aria-labelledby={`arch-group-${group}`}>
                    {repos.map(r => (
                      <li key={r}>
                        <button
                          type="button"
                          aria-current={r === repo ? "true" : undefined}
                          style={{"--hue": `var(--hue-${DATA[r].hue})`}}
                          onClick={() => choose(r)}
                        >
                          {DATA[r].name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null;
            })}
          </div>
          {shown.length ? null : (
            <p className="arch-picker__none">No project matches.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function Anatomy({repo, onSelect, onClose, paused = false}) {
  const dialogRef = useRef(null);
  const stageRef = useRef(null);
  const anchor = useRef(null);
  const drag = useRef(null);
  const project = DATA[repo];
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(isPhone);
  const [width, setWidth] = useState(null); // the stage's width
  const [turned, setTurned] = useState(null); // null: pick the layout
  const [zoom, setZoom] = useState(null); // null: the opening zoom
  const [hot, setHot] = useState(null);
  const [picked, setPicked] = useState(null);

  // Fit means the stage's width (zoom at most 1); the height follows. The
  // direction that fits wider opens, the README's on a tie.
  const [lr, tb] = project.layouts;
  const fitOf = l => (width ? Math.min(1, width / l.w) : 1);
  const [main, other] = project.dir === "LR" ? [lr, tb] : [tb, lr];
  const auto = fitOf(main) >= fitOf(other) ? main : other;
  const layout = turned === null ? auto : turned ? tb : lr;
  const useTb = layout === tb;
  const fit = fitOf(layout);
  const k = zoom === null ? Math.max(MIN_OPEN, fit) : zoom;
  const wide = width ? layout.w * k > width + 1 : false;
  const nodes = project.nodes.map((n, i) => ({...n, ...layout.nodes[i]}));
  const edges = project.edges.map((e, i) => ({...e, ...layout.edges[i]}));
  const at = REPOS.indexOf(repo);
  const step = by => REPOS[(at + by + REPOS.length) % REPOS.length];

  // Open as a modal (focus trap, Esc and inert page built in), then slide.
  useEffect(() => {
    const dialog = dialogRef.current;
    const onCloseEvent = () => onClose();
    dialog.addEventListener("close", onCloseEvent);
    if (!dialog.open) dialog.showModal();
    const frame = requestAnimationFrame(() => setOpen(true));
    return () => {
      cancelAnimationFrame(frame);
      dialog.removeEventListener("close", onCloseEvent);
    };
  }, [onClose]);

  // The stage's width (none until the dialog shows), and phone or not. The
  // dialog is observed, not the stage: its height follows the zoom.
  useEffect(() => {
    const measure = () => {
      setWidth(stageRef.current.clientWidth);
      setPhone(isPhone());
    };
    if (typeof ResizeObserver !== "function") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(dialogRef.current);
    return () => observer.disconnect();
  }, []);

  // A new project opens at its own fit, scrolled to the start.
  useLayoutEffect(() => {
    setTurned(null);
    setZoom(null);
    setHot(null);
    setPicked(null);
    stageRef.current.scrollLeft = 0;
  }, [repo]);

  // Keep the point under the pointer (or the centre) in place on zoom.
  useLayoutEffect(() => {
    if (anchor.current) {
      const {cx, ax} = anchor.current;
      stageRef.current.scrollLeft = cx * k - ax;
      anchor.current = null;
    }
  }, [k]);

  const zoomTo = (next, ax = stageRef.current.clientWidth / 2) => {
    anchor.current = {cx: (stageRef.current.scrollLeft + ax) / k, ax};
    setZoom(Math.min(2, Math.max(0.3, next)));
  };

  // Ctrl + wheel (and a trackpad pinch) zooms; a plain wheel scrolls.
  const wheelZoom = useRef(null);
  wheelZoom.current = (deltaY, ax) => zoomTo(k * Math.exp(-deltaY * 0.002), ax);
  useEffect(() => {
    const stage = stageRef.current;
    const onWheel = event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const ax = event.clientX - stage.getBoundingClientRect().left;
      wheelZoom.current(event.deltaY, ax);
    };
    stage.addEventListener("wheel", onWheel, {passive: false});
    return () => stage.removeEventListener("wheel", onWheel);
  }, []);

  // Mouse drag pans: sideways in the stage, up and down in the drawer.
  // Touch already scrolls natively.
  const onPointerDown = event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const stage = stageRef.current;
    const dialog = dialogRef.current;
    const start = {
      x: event.clientX,
      y: event.clientY,
      left: stage.scrollLeft,
      top: dialog.scrollTop,
      moved: false
    };
    drag.current = start;
    const move = e => {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) start.moved = true;
      if (start.moved) {
        stage.scrollLeft = start.left - dx;
        dialog.scrollTop = start.top - dy;
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const pick = i => {
    if (drag.current && drag.current.moved) return;
    setPicked(picked === i ? null : i);
  };
  const node = picked === null ? null : nodes[picked];
  const names = list => list.map(i => titleOf(nodes[i])).join(", ");
  const from = edges.filter(e => e.t === picked).map(e => e.f);
  const to = edges.filter(e => e.f === picked).map(e => e.t);

  return (
    <dialog
      ref={dialogRef}
      className={`anatomy${open ? " anatomy--open" : ""}${
        paused ? " anatomy--still" : ""
      }`}
      aria-labelledby="anatomy-title"
      style={{"--hue": `var(--hue-${project.hue})`}}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="anatomy__head">
        <h2 className="anatomy__title" id="anatomy-title">
          Architecture
        </h2>
        <button
          type="button"
          className="btn anatomy__close"
          onClick={() => dialogRef.current.close()}
        >
          <IconClose />
          Close
        </button>
      </div>
      <Picker repo={repo} onSelect={onSelect} />

      <div className="arch-bar">
        <p className="arch-bar__name">
          {project.name}
          <span className="arch-bar__meta">
            {KIND[project.kind]} · {at + 1} of {REPOS.length}
          </span>
          <span className="arch-bar__step">
            <button
              type="button"
              className="btn"
              aria-label={`Previous: ${DATA[step(-1)].name}`}
              onClick={() => onSelect(step(-1))}
            >
              ←
            </button>
            <button
              type="button"
              className="btn"
              aria-label={`Next: ${DATA[step(1)].name}`}
              onClick={() => onSelect(step(1))}
            >
              →
            </button>
          </span>
        </p>
        <div className="arch-bar__tools">
          <button
            type="button"
            className="btn arch-bar__turn"
            aria-pressed={useTb}
            onClick={() => {
              setTurned(!useTb);
              setZoom(null);
            }}
          >
            Top to bottom
          </button>
          <button
            type="button"
            className="btn"
            aria-label="Zoom out"
            onClick={() => zoomTo(k / 1.25)}
          >
            −
          </button>
          <button
            type="button"
            className="btn"
            aria-label="Zoom in"
            onClick={() => zoomTo(k * 1.25)}
          >
            +
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setZoom(fit);
              stageRef.current.scrollLeft = 0;
            }}
          >
            Fit
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className={wide ? "arch-stage is-wide" : "arch-stage"}
        onPointerDown={onPointerDown}
      >
        <div
          className="arch-stage__canvas"
          style={{width: layout.w * k, height: layout.h * k}}
        >
          <Diagram
            key={`${repo}-${useTb}`}
            project={project}
            layout={layout}
            tb={useTb}
            nodes={nodes}
            edges={edges}
            hot={hot}
            picked={picked}
            paused={paused}
            onHot={setHot}
            onPick={pick}
          />
        </div>
      </div>
      {wide ? (
        <p className="arch-hint">
          {phone
            ? "Drag to pan sideways; Fit shows the full width."
            : "Drag to pan sideways; Ctrl + wheel zooms; Fit shows the full width."}
        </p>
      ) : null}

      <p className="arch-note" aria-live="polite">
        {node ? (
          <>
            <strong>{fullLabel(node)}</strong>
            <br />
            {from.length ? `From: ${names(from)}. ` : ""}
            {to.length ? `To: ${names(to)}.` : ""}
          </>
        ) : (
          "Select a part to read its full label and connections."
        )}
      </p>

      <div className="arch-meta">
        <p className="arch-meta__summary">{project.summary}</p>
        <a
          className="text-link"
          href={`https://github.com/harshit3355/${repo}#readme`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read the README
          <IconArrowUpRight />
          <span className="visually-hidden">
            {" "}
            ({project.name} on GitHub, opens in a new tab)
          </span>
        </a>
      </div>

      {/* Open on phones, where it reads better than the diagram. */}
      <details className="arch-text" open={phone}>
        <summary>Diagram as text</summary>
        <ul>
          {edges.map((e, i) => (
            <li key={i}>
              {fullLabel(nodes[e.f])} → {fullLabel(nodes[e.t])}
              {e.label ? `: ${e.label.join(" ")}` : ""}
            </li>
          ))}
        </ul>
      </details>
    </dialog>
  );
}
