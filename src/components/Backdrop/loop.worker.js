// Deploy-loop worker. The WebGL2 context is made first, so a browser without
// WebGL never downloads three.js. Messages that arrive while it loads wait.
/* global globalThis */
let handle = null;
const waiting = [];

globalThis.onmessage = ({data}) => {
  if (data.type !== "init") {
    if (handle) handle(data);
    else waiting.push(data);
    return;
  }
  const gl = data.canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    stencil: false,
    powerPreference: "low-power"
  });
  if (!gl) {
    globalThis.postMessage("fail");
    return;
  }
  import(/* webpackChunkName: "deploy-loop" */ "./deployLoop")
    .then(({default: start}) => {
      handle = start(data, gl);
      waiting.forEach(handle);
    })
    .catch(() => globalThis.postMessage("fail"));
};
