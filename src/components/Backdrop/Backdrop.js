import React, {useEffect, useRef, useState} from "react";
import {blockFacets, iso, num, pts} from "../../utils/iso";
import "./Backdrop.scss";

// Decoration behind the cards: soft colour fields, an isometric lattice, a
// small "cluster" of blocks (the poster) and faceted shards in the
// bottom-right (desktop only). One packet travels a trace and one LED pulses,
// both inside the cluster SVG and off under reduced motion. Nothing here is
// interactive or read by screen readers.
//
// From 1100 x 660, once the page is idle, the poster gives way to a
// full-viewport three.js scene behind the cards (deployLoop.js, drawn by a
// worker; loopHost.js forwards the pointer over the background). The poster
// stays when the gate fails, the chunk or WebGL fails, or the context is
// lost; nothing is logged. "Pause animation" in the nav stops both: the
// scene keeps one still frame, the poster its CSS animations.

// Cluster: blocks back to front (x + y ascending), traces at z = 0.
const P = iso(240, 110);
const BLOCKS = [
  {x: 0, y: 0, w: 2, d: 2, h: 3, tone: "accent"},
  {x: 3, y: 0, w: 2, d: 2, h: 2, tone: "accent"},
  {x: 0, y: 3, w: 2, d: 2, h: 1.5, tone: "warm"},
  {x: 3, y: 3, w: 1, d: 1, h: 1, tone: "outline"}
];
const TRACES = [
  [
    [-9, 1],
    [0, 1]
  ],
  [
    [1, -9],
    [1, 0]
  ],
  [
    [2, 1],
    [3, 1]
  ],
  [
    [1, 2],
    [1, 3]
  ],
  [
    [3.5, 2],
    [3.5, 3]
  ]
];
const PACKET = [
  [-9, 1],
  [3.5, 1],
  [3.5, 3.5]
];
const path = list =>
  list.map((p, i) => `${i ? "L" : "M"}${pts([P(...p, 0)])}`).join(" ");
const LEDS = [P(2, 0.5, 2.5), P(2, 1, 2.5), P(2, 1.5, 2.5)];

function Cluster() {
  return (
    <svg className="backdrop__cluster" viewBox="0 0 480 300" focusable="false">
      {TRACES.map(t => (
        <path key={t.join()} className="iso__trace" d={path(t)} />
      ))}
      <path className="iso__packet" d={path(PACKET)} pathLength="1000" />
      {BLOCKS.map(b =>
        blockFacets(P, b).map(({face, outline, halves}) => (
          <g key={`${b.x}${b.y}${face}`}>
            {b.tone === "outline"
              ? null
              : halves.map(({half, points}) => (
                  <polygon
                    key={half}
                    className={`facet facet--${b.tone} facet--${face}-${half}`}
                    points={points}
                  />
                ))}
            <polygon
              className={
                b.tone === "outline"
                  ? "iso__edge iso__edge--dashed"
                  : "iso__edge"
              }
              points={outline}
            />
          </g>
        ))
      )}
      {LEDS.map(([cx, cy], i) => (
        <circle
          key={i}
          className={i === 2 ? "iso__led iso__led--live" : "iso__led"}
          cx={num(cx)}
          cy={num(cy)}
          r="2.2"
        />
      ))}
    </svg>
  );
}

// Shards: triangles of one isometric cell, "up" or "down".
const Q = iso(180, 40);
const SHARDS = [
  [0, 0, "up", "accent-a"],
  [0, 0, "down", "accent-b"],
  [1, 0, "up", "warm-a"],
  [1, 1, "down", "accent-c"],
  [1, 1, "up", "outline"],
  [2, 1, "up", "accent-b"],
  [2, 2, "down", "warm-b"],
  [0, 1, "up", "outline"],
  [2, 2, "up", "accent-c"]
];
const shard = (i, j, dir) =>
  pts(
    dir === "up"
      ? [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1)]
      : [Q(i, j), Q(i + 1, j + 1), Q(i, j + 1)]
  );

function Shards() {
  return (
    <svg
      className="backdrop__shards"
      viewBox="100 30 170 110"
      focusable="false"
    >
      {SHARDS.map(([i, j, dir, tone]) => (
        <polygon
          key={`${i}${j}${dir}`}
          className={`shard shard--${tone}`}
          points={shard(i, j, dir)}
        />
      ))}
    </svg>
  );
}

const GATE = "(min-width: 1100px) and (min-height: 660px)";
const matches = query =>
  typeof window.matchMedia === "function" && window.matchMedia(query).matches;
// Desktop, motion allowed, no Save-Data, WebGL2 (drawn by a worker, so the
// canvas must transfer), and 4+ GB and 4+ cores where the browser says.
function canRun() {
  const nav = window.navigator || {};
  return (
    matches(GATE) &&
    !matches("(prefers-reduced-motion: reduce)") &&
    "WebGL2RenderingContext" in window &&
    "transferControlToOffscreen" in HTMLCanvasElement.prototype &&
    !(nav.connection && nav.connection.saveData) &&
    !(nav.deviceMemory < 4) &&
    !(nav.hardwareConcurrency < 4)
  );
}

function useDeployLoop(canvasRef, isDark, paused) {
  const [live, setLive] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const loop = useRef(null);
  const dark = useRef(isDark);
  dark.current = isDark;
  const still = useRef(paused);
  still.current = paused;

  useEffect(() => {
    if (loop.current) loop.current.setTheme(isDark);
  }, [isDark]);

  useEffect(() => {
    if (loop.current) loop.current.setPaused(paused);
  }, [paused]);

  useEffect(() => {
    let disposed = false;
    let pending = false;
    const stop = () => {
      if (loop.current) {
        loop.current.destroy();
        loop.current = null;
        setLive(false);
        // A transferred canvas can't be reused: the next start gets a new one.
        setCanvasKey(k => k + 1);
      }
    };
    const begin = () => {
      if (disposed || pending || loop.current || !canRun()) return;
      pending = true;
      import(/* webpackChunkName: "deploy-loop-host" */ "./loopHost")
        .then(({default: start}) => {
          pending = false;
          if (disposed || !canRun() || !canvasRef.current) return;
          const controls = start(canvasRef.current, {
            dark: dark.current,
            paused: still.current,
            onFail: stop
          });
          loop.current = controls;
          controls.ready.then(ok => {
            if (ok && loop.current === controls) setLive(true);
          });
        })
        .catch(() => {
          pending = false;
        });
    };
    const onChange = () => (canRun() ? begin() : stop());
    const queries = [GATE, "(prefers-reduced-motion: reduce)"].map(q =>
      typeof window.matchMedia === "function" ? window.matchMedia(q) : null
    );
    queries.forEach(q => q && q.addEventListener("change", onChange));
    // After load, when the page is idle (4 s at most; Safari has no
    // requestIdleCallback).
    let timer = 0;
    const whenIdle = () => {
      timer = window.requestIdleCallback
        ? window.requestIdleCallback(begin, {timeout: 4000})
        : window.setTimeout(begin, 1500);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, {once: true});
    return () => {
      disposed = true;
      window.removeEventListener("load", whenIdle);
      if (window.cancelIdleCallback) window.cancelIdleCallback(timer);
      window.clearTimeout(timer);
      queries.forEach(q => q && q.removeEventListener("change", onChange));
      if (loop.current) loop.current.destroy();
      loop.current = null;
    };
  }, [canvasRef]);

  return [live, canvasKey];
}

export default function Backdrop({isDark = true, paused = false}) {
  const canvasRef = useRef(null);
  const [live, canvasKey] = useDeployLoop(canvasRef, isDark, paused);
  const className = [
    "backdrop",
    live && "backdrop--live",
    paused && "backdrop--paused"
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className} aria-hidden="true">
      <canvas key={canvasKey} ref={canvasRef} className="backdrop__loop" />
      <div className="backdrop__glow" />
      <svg
        className="backdrop__grid"
        width="100%"
        height="100%"
        focusable="false"
      >
        <defs>
          <pattern
            id="iso-lattice"
            width="48.5"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              className="backdrop__lattice"
              d="M0 14 L24.25 0 L48.5 14 L24.25 28 Z M24.25 0 V28"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#iso-lattice)" />
      </svg>
      <Cluster />
      <Shards />
    </div>
  );
}
