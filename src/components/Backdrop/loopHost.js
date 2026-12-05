import {ANATOMY} from "../../utils/anatomy";

// Main-thread side of the 3D background. The canvas goes to a worker, so
// three.js, the scene and every frame run off the main thread. This side
// forwards size (with the card edges the scene composes around), theme, tab
// visibility, pause, scroll and the pointer, and shows the tooltip, cursor
// and Anatomy links the worker asks for. The pointer only counts over the
// background: never through a card, the nav or the header.

// Tooltip text per object, and the project whose architecture a click opens
// (the first one the drawer has).
const TIPS = {
  githubactions: ["GitHub Actions", "CI · click to run the pipeline"],
  docker: ["Docker", "container image"],
  argo: ["Argo Rollouts", "progressive delivery"],
  kubernetes: ["Kubernetes", "orchestration"],
  prometheus: ["Prometheus", "metrics · click to pulse the gauge"],
  terraform: ["Terraform", "infrastructure as code"],
  helm: ["Helm", "Kubernetes package manager"],
  jenkins: ["Jenkins", "CI server"],
  github: ["GitHub", "source, releases and OIDC"],
  ansible: ["Ansible", "configuration management"],
  python: ["Python", "tooling and research prototypes"],
  grafana: ["Grafana", "dashboards"],
  trivy: ["Trivy", "image and IaC scanning"],
  nginx: ["NGINX", "Kubernetes ingress"],
  sonarqubeserver: ["SonarQube", "code quality gate"],
  linux: ["Linux", "servers and shell"],
  gauge: ["e-value", "the rollout aborts at 20 or more"],
  cluster: ["kind cluster", "drag to turn it · click a pod"],
  pod: ["Pod", "click to fail it; it is rescheduled"]
};
const OPEN = {
  argo: ["rollouts-plugin-metric-sequential"],
  kubernetes: ["vpa-recommender-oom-budget"],
  docker: ["sigverify-conformance"],
  terraform: ["terracog", "aws-ecs-platform-blueprint"],
  helm: ["keda-scaler-wait-slo", "sigverify-conformance"],
  github: ["janus-gate"], // GitHub OIDC trust policies
  python: ["chaos-witness"] // the prototypes are Python
};
// Supporting links (LINKS in deployLoop.js, same order): the tooltip's
// last line on either end.
const FLOWS = [
  "GitHub → GitHub Actions · a push starts CI",
  "Docker → Trivy · images scanned before deploy",
  "Helm → Argo CD · charts synced by GitOps",
  "Terraform → cluster · infrastructure as code",
  "Prometheus → Grafana · metrics to dashboards"
];
const repoFor = id => (OPEN[id] || []).find(repo => ANATOMY.includes(repo));

const BACKGROUND =
  ".app, .shell, .shell__header, .shell__nav, .shell__main, .shell__footer";
const isBackground = target =>
  target === document.body ||
  target === document.documentElement ||
  Boolean(target && target.matches && target.matches(BACKGROUND));

// Card edges at the top of the page, in CSS px: the scene fills the space
// around them.
function measure() {
  const header =
    document.querySelector(".shell__header .profile") ||
    document.querySelector(".shell__header");
  const nav = document.querySelector(".side-nav");
  if (!header) return null;
  const box = header.getBoundingClientRect();
  const hb = box.bottom + window.scrollY;
  return {
    L: box.left,
    R: box.right,
    hb,
    nr: nav ? nav.getBoundingClientRect().right : 0,
    nb: nav ? hb + 20 + nav.offsetHeight : 0
  };
}

export default function start(canvas, {dark, paused, onFail}) {
  const worker = new Worker(
    /* webpackChunkName: "deploy-loop-worker" */
    new URL("./loop.worker.js", import.meta.url)
  );
  const html = document.documentElement;
  let dead = false;
  let isPaused = paused;
  let hovered = null;
  let settle;
  const ready = new Promise(resolve => (settle = resolve));
  const post = message => {
    if (!dead) worker.postMessage(message);
  };
  const size = () => ({
    type: "size",
    width: canvas.clientWidth,
    height: canvas.clientHeight,
    dpr: window.devicePixelRatio || 1,
    layout: measure()
  });
  const scrollPart = () => {
    const range = html.scrollHeight - window.innerHeight;
    return range > 0 ? Math.min(1, window.scrollY / range) : 0;
  };

  const tip = document.createElement("div");
  tip.className = "backdrop__tip";
  tip.setAttribute("aria-hidden", "true");
  tip.append(
    document.createElement("strong"),
    document.createElement("span"),
    document.createElement("span")
  );
  document.body.append(tip);
  function showHover({id, x, y, r, link}) {
    hovered = isPaused ? null : id;
    document.body.style.cursor = !hovered
      ? ""
      : hovered === "cluster" || hovered === "pod"
      ? "grab"
      : "pointer";
    if (!hovered) {
      tip.classList.remove("backdrop__tip--on");
      return;
    }
    const [name, line] = TIPS[hovered];
    tip.firstChild.textContent = name;
    tip.children[1].textContent = repoFor(hovered)
      ? `${line} · click for its architecture`
      : line;
    tip.lastChild.textContent = FLOWS[link] || "";
    // Under the object, inside the free space it sits in (a side gutter, or
    // the rail under the nav), so it never covers a card or the nav.
    const card = (
      document.querySelector(".shell__header .profile") || document.body
    ).getBoundingClientRect();
    const nav = (
      document.querySelector(".side-nav") || document.body
    ).getBoundingClientRect();
    let lo = 0;
    let hi = card.left;
    let top = 0;
    if (x > card.right) {
      lo = card.right;
      hi = html.clientWidth;
    } else if (x > card.left) {
      hi = nav.right;
      top = nav.bottom;
    }
    tip.style.maxWidth = `${Math.max(hi - lo - 16, 0)}px`;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const bottom = window.innerHeight - 8 - h;
    const left = Math.min(Math.max(x - w / 2, lo + 8), hi - 8 - w);
    let ty = y + r + 8;
    if (ty > bottom) ty = y - r - 8 - h;
    ty = Math.min(Math.max(ty, top + 8), bottom);
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(
      ty
    )}px)`;
    tip.classList.add("backdrop__tip--on");
  }
  // The drawer opens through Main's "#anatomy-<repo>" link handling.
  function open(id) {
    const repo = repoFor(id);
    if (!repo) return;
    const link = document.createElement("a");
    link.href = `#anatomy-${repo}`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  }

  // Pointer and scroll go over once per frame at most.
  let frame = 0;
  let pointer = null;
  let scrolled = false;
  const flush = () => {
    frame = 0;
    if (pointer) post(pointer);
    if (scrolled) post({type: "scroll", p: scrollPart()});
    pointer = null;
    scrolled = false;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(flush);
  };
  const onMove = event => {
    if (event.pointerType === "touch") return;
    pointer = {
      type: "pointer",
      x: event.clientX,
      y: event.clientY,
      bg: isBackground(event.target)
    };
    schedule();
  };
  const onScroll = () => {
    scrolled = true;
    schedule();
  };
  const onDown = event => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    if (!isBackground(event.target)) return;
    // No text selection while the cluster turns.
    if (hovered === "cluster" || hovered === "pod") event.preventDefault();
    post({type: "down", x: event.clientX, y: event.clientY});
  };
  const onUp = () => post({type: "up"});
  const onClick = event => {
    if (isBackground(event.target)) {
      post({type: "click", x: event.clientX, y: event.clientY});
    }
  };
  const onVisibility = () => post({type: "hidden", hidden: document.hidden});
  const observer = new ResizeObserver(() => post(size()));
  const LISTENERS = [
    ["pointermove", onMove, {passive: true}],
    ["scroll", onScroll, {passive: true}],
    ["pointerdown", onDown],
    ["pointerup", onUp, {passive: true}],
    ["pointercancel", onUp, {passive: true}],
    ["click", onClick, {passive: true}]
  ];

  function destroy() {
    if (dead) return;
    dead = true;
    worker.terminate(); // frees the context and everything on the GPU
    observer.disconnect();
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", onVisibility);
    LISTENERS.forEach(([type, fn]) => window.removeEventListener(type, fn));
    tip.remove();
    document.body.style.cursor = "";
    html.classList.remove("backdrop-dragging");
    settle(false);
  }
  const fail = () => {
    if (dead) return;
    destroy();
    onFail();
  };

  worker.onmessage = ({data}) => {
    if (data === "ready") settle(true);
    else if (data.type === "hover") showHover(data);
    else if (data.type === "drag") {
      html.classList.toggle("backdrop-dragging", data.on);
    } else if (data.type === "open") open(data.id);
    else fail();
  };
  // Handled here, so nothing reaches the console; the poster stays.
  worker.onerror = event => {
    event.preventDefault();
    fail();
  };
  const offscreen = canvas.transferControlToOffscreen();
  worker.postMessage(
    {
      ...size(),
      type: "init",
      canvas: offscreen,
      dark,
      paused,
      hidden: document.hidden
    },
    [offscreen]
  );
  post({type: "scroll", p: scrollPart()});
  observer.observe(canvas);
  [".shell__header", ".side-nav"].forEach(selector => {
    const element = document.querySelector(selector);
    if (element) observer.observe(element);
  });
  document.addEventListener("visibilitychange", onVisibility);
  LISTENERS.forEach(([type, fn, options]) =>
    window.addEventListener(type, fn, options)
  );

  return {
    ready,
    setTheme: isDark => post({type: "theme", dark: isDark}),
    setPaused: value => {
      isPaused = value;
      if (value) {
        showHover({id: null});
        html.classList.remove("backdrop-dragging");
      }
      post({type: "paused", paused: value});
    },
    destroy
  };
}
