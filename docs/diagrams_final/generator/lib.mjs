// Shared helpers for the MindCare diagram set.
// Style is matched to the BranchSync "final_bw" diagrams: black & white, Arial,
// thin page frame, bold centred title, white halo behind labels.

const F = 'Arial, Helvetica, sans-serif';
const MONO = "'Courier New', Courier, monospace";
const HALO = 'paint-order: stroke; stroke: #ffffff; stroke-width: 3.5px; stroke-linejoin: round;';

const BASE = `
      .page   { fill: #ffffff; }
      .frame  { fill: none; stroke: #000000; stroke-width: 1; }
      .title  { font: 700 22px ${F}; fill: #000000; text-anchor: middle; }`;

export const CSS = {
  dfd: `
      .entity      { fill: #f0f0f0; stroke: #000000; stroke-width: 1.6; }
      .entity-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .entity-big  { font: 700 13px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .process      { fill: #ffffff; stroke: #000000; stroke-width: 1.7; }
      .process-text { font: 400 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .process-big  { font: 700 15px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .process-no   { font: 700 13px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .process-st   { font: 400 10px ${F}; fill: #333333; text-anchor: middle; dominant-baseline: middle; }
      .pline        { stroke: #000000; stroke-width: 1.3; }
      .store      { fill: #f7f7f7; stroke: #000000; stroke-width: 1.4; }
      .store-id   { font: 700 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .store-text { font: 400 11px ${F}; fill: #000000; text-anchor: start; }
      .flow { stroke: #000000; stroke-width: 1.3; fill: none; marker-end: url(#arw); }
      .lbl  { font: 400 11px ${F}; fill: #000000; text-anchor: middle; ${HALO} }`,
  activity: `
      .part-line { stroke: #999999; stroke-width: 1.1; stroke-dasharray: 6 5; }
      .part-text { font: 700 13px ${F}; fill: #000000; text-anchor: middle; }
      .action      { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .action-grey { fill: #f0f0f0; stroke: #000000; stroke-width: 1.6; }
      .action-text { font: 400 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .decision      { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .decision-text { font: 400 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .terminal      { fill: #f0f0f0; stroke: #000000; stroke-width: 1.6; }
      .terminal-text { font: 700 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .bar        { fill: #000000; }
      .node-start { fill: #000000; }
      .node-end-o { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .node-end-i { fill: #000000; }
      .flow { stroke: #000000; stroke-width: 1.5; fill: none; marker-end: url(#arw); }
      .alt  { stroke: #000000; stroke-width: 1.3; fill: none; stroke-dasharray: 7 4; marker-end: url(#arw-open); }
      .lbl { font: 400 11px ${F}; fill: #000000; text-anchor: middle; ${HALO} }
      .st  { font: italic 400 10px ${F}; fill: #333333; text-anchor: middle; ${HALO} }`,
  cls: `
      .cls      { fill: #ffffff; stroke: #000000; stroke-width: 1.5; }
      .cls-hdr  { fill: #eaeaea; stroke: #000000; stroke-width: 1.5; }
      .cls-name { font: 700 13px ${F}; fill: #000000; text-anchor: middle; }
      .stereo   { font: italic 400 10px ${F}; fill: #333333; text-anchor: middle; }
      .attr     { font: 400 11px ${MONO}; fill: #000000; text-anchor: start; }
      .meth     { font: 400 11px ${MONO}; fill: #000000; text-anchor: start; }
      .sep      { stroke: #000000; stroke-width: 1.1; }
      .assoc { stroke: #000000; stroke-width: 1.3; fill: none; }
      .comp  { stroke: #000000; stroke-width: 1.3; fill: none; marker-start: url(#diamond); }
      .dep   { stroke: #000000; stroke-width: 1.1; fill: none; stroke-dasharray: 6 4; marker-end: url(#arw-open); }
      .mult  { font: 400 10px ${F}; fill: #000000; text-anchor: middle; paint-order: stroke; stroke: #ffffff; stroke-width: 3px; stroke-linejoin: round; }`,
  erd: `
      .ent      { fill: #ffffff; stroke: #000000; stroke-width: 2; }
      .ent-text { font: 700 14px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .rel      { fill: #e4e4e4; stroke: #000000; stroke-width: 1.8; }
      .rel-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .att      { fill: #ffffff; stroke: #000000; stroke-width: 1.3; }
      .att-text { font: 400 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .pk-line  { stroke: #000000; stroke-width: 1; }
      .link { stroke: #000000; stroke-width: 1.4; fill: none; }
      .card { font: italic 700 13px ${F}; fill: #000000; text-anchor: middle; paint-order: stroke; stroke: #ffffff; stroke-width: 4px; stroke-linejoin: round; }`,
  seq: `
      .obj      { fill: #f0f0f0; stroke: #000000; stroke-width: 1.6; }
      .obj-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .actor      { fill: none; stroke: #000000; stroke-width: 1.6; }
      .actor-head { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .actor-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; }
      .life { stroke: #666666; stroke-width: 1.1; stroke-dasharray: 6 5; }
      .call   { stroke: #000000; stroke-width: 1.4; fill: none; marker-end: url(#arw); }
      .ret    { stroke: #000000; stroke-width: 1.2; fill: none; stroke-dasharray: 6 4; marker-end: url(#arw-open); }
      .msg    { font: 400 11px ${F}; fill: #000000; text-anchor: middle; ${HALO} }
      .band      { stroke: #999999; stroke-width: 1; stroke-dasharray: 3 4; }
      .band-text { font: 700 12px ${F}; fill: #000000; text-anchor: start; paint-order: stroke; stroke: #ffffff; stroke-width: 4px; stroke-linejoin: round; }`,
  swim: `
      .lane-head      { fill: #e4e4e4; stroke: #000000; stroke-width: 1.4; }
      .lane-head-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .lane           { fill: #ffffff; stroke: #9a9a9a; stroke-width: 0.9; }
      .step       { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .step-text  { font: 400 12px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .decision      { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .decision-text { font: 400 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .terminal      { fill: #ffffff; stroke: #000000; stroke-width: 1.8; }
      .terminal-text { font: 700 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .status      { fill: #f0f0f0; stroke: #000000; stroke-width: 1; stroke-dasharray: 5 3; }
      .status-text { font: 400 10px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .audit      { fill: #ffffff; stroke: #555555; stroke-width: 1; stroke-dasharray: 1.5 2.5; }
      .audit-text { font: italic 400 10px ${F}; fill: #222222; text-anchor: middle; dominant-baseline: middle; }
      .flow       { stroke: #000000; stroke-width: 1.6; fill: none; marker-end: url(#arw); }
      .alt        { stroke: #000000; stroke-width: 1.4; fill: none; stroke-dasharray: 7 4; marker-end: url(#arw-open); }
      .audit-line { stroke: #666666; stroke-width: 1; fill: none; stroke-dasharray: 1.5 2.5; marker-end: url(#arw-sm); }
      .lbl        { font: 400 11px ${F}; fill: #000000; text-anchor: middle; ${HALO} }`,
  uc: `
      .boundary      { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .boundary-text { font: 700 14px ${F}; fill: #000000; text-anchor: middle; }
      .uc      { fill: #ffffff; stroke: #000000; stroke-width: 1.4; }
      .uc-text { font: 400 11px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .actor      { fill: none; stroke: #000000; stroke-width: 1.6; }
      .actor-head { fill: #ffffff; stroke: #000000; stroke-width: 1.6; }
      .actor-text { font: 700 12px ${F}; fill: #000000; text-anchor: middle; }
      .assoc   { stroke: #000000; stroke-width: 1.1; fill: none; }
      .gen     { stroke: #000000; stroke-width: 1.2; fill: none; }
      .gen-end { stroke: #000000; stroke-width: 1.2; fill: none; marker-end: url(#tri); }
      .include { stroke: #000000; stroke-width: 1.1; fill: none; stroke-dasharray: 6 4; marker-end: url(#arw-open); }
      .stereo  { font: italic 400 10px ${F}; fill: #000000; text-anchor: middle; ${HALO} }`,
  gantt: `
      .hdr      { fill: #2b2b2b; stroke: #000000; stroke-width: 1.2; }
      .hdr-text { font: 700 17px ${F}; fill: #ffffff; text-anchor: middle; dominant-baseline: middle; }
      .sub      { fill: #e4e4e4; stroke: #000000; stroke-width: 1; }
      .sub-text { font: 700 14px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .row-line { stroke: #9a9a9a; stroke-width: 1; }
      .col-line { stroke: #000000; stroke-width: 1.2; }
      .grid     { stroke: #c4c4c4; stroke-width: 0.9; stroke-dasharray: 4 4; }
      .border   { fill: none; stroke: #000000; stroke-width: 1.6; }
      .icon      { fill: #ffffff; stroke: #000000; stroke-width: 1.8; }
      .icon-text { font: 700 15px ${F}; fill: #000000; text-anchor: middle; dominant-baseline: middle; }
      .phase     { font: 700 15px ${F}; fill: #000000; text-anchor: start; dominant-baseline: middle; }
      .desc      { font: 400 14px ${F}; fill: #000000; text-anchor: start; dominant-baseline: middle; }
      .bar { stroke: #000000; stroke-width: 1.3; }`,
};

const MARKERS = `
    <marker id="arw" markerWidth="9" markerHeight="9" refX="7.5" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L8,3 z" fill="#000000"/>
    </marker>
    <marker id="arw-open" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L8,3 L0,6" fill="none" stroke="#000000" stroke-width="1.2"/>
    </marker>
    <marker id="arw-sm" markerWidth="8" markerHeight="8" refX="6.5" refY="2.5" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,5 L7,2.5 z" fill="#666666"/>
    </marker>
    <marker id="tri" markerWidth="14" markerHeight="14" refX="11" refY="6" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M1,1 L11,6 L1,11 z" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>
    </marker>
    <marker id="diamond" markerWidth="18" markerHeight="12" refX="1" refY="6" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M1,6 L8,1 L15,6 L8,11 z" fill="#000000" stroke="#000000" stroke-width="1"/>
    </marker>`;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Full SVG document. kind = key of CSS (or array of keys). */
export function doc({ w, h, title, kind, body, frame = true, titleSize }) {
  const kinds = Array.isArray(kind) ? kind : [kind];
  const css = BASE + kinds.map((k) => CSS[k]).join('') + (titleSize ? `\n      .title { font-size: ${titleSize}px; }` : '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <style>${css}
    </style>${MARKERS}
  </defs>

  <rect class="page" x="0" y="0" width="${w}" height="${h}"/>
${frame ? `  <rect class="frame" x="12" y="12" width="${w - 24}" height="${h - 24}"/>\n` : ''}${title ? `  <text class="title" x="${w / 2}" y="48">${esc(title)}</text>\n` : ''}
${body.join('\n')}
</svg>
`;
}

const r1 = (n) => Math.round(n * 10) / 10;

/** Text; '\n' splits lines which are stacked and centred around y. */
export function T(x, y, str, cls, lh = 15) {
  const lines = String(str).split('\n');
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return lines.map((l, i) => `  <text class="${cls}" x="${r1(x)}" y="${r1(y0 + i * lh)}">${esc(l)}</text>`).join('\n');
}

/** Polyline path through points [[x,y],...] */
export function P(pts, cls, extra = '') {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${r1(p[0])},${r1(p[1])}`).join(' ');
  return `  <path class="${cls}" d="${d}"${extra}/>`;
}

export const rect = (x, y, w, h, cls, rx = 0) =>
  `  <rect class="${cls}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
export const circle = (cx, cy, r, cls) => `  <circle class="${cls}" cx="${r1(cx)}" cy="${r1(cy)}" r="${r}"/>`;
export const ellipse = (cx, cy, rx, ry, cls) => `  <ellipse class="${cls}" cx="${r1(cx)}" cy="${r1(cy)}" rx="${rx}" ry="${ry}"/>`;
export const line = (x1, y1, x2, y2, cls) => `  <line class="${cls}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
export const poly = (pts, cls) => `  <polygon class="${cls}" points="${pts.map((p) => `${r1(p[0])},${r1(p[1])}`).join(' ')}"/>`;

/** Point on a circle toward angle (degrees, 0 = right, 90 = up). */
export const onC = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];

/** Point where the ray from circle centre toward (tx,ty) leaves the circle. */
export function towards(cx, cy, r, tx, ty) {
  const a = Math.atan2(ty - cy, tx - cx);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

// ---------------------------------------------------------------- DFD shapes
export function entity(x, y, w, h, label, big = false) {
  return [rect(x, y, w, h, 'entity'), T(x + w / 2, y + h / 2, label, big ? 'entity-big' : 'entity-text', big ? 18 : 16)].join('\n');
}
/** DFD process circle: number, divider, label (and optional status line). */
export function process(cx, cy, r, no, label, status) {
  const out = [circle(cx, cy, r, 'process')];
  const lines = label.split('\n').length + (status ? 1 : 0);
  const block = lines * 14;
  const top = cy - (block + 22) / 2;
  out.push(T(cx, top + 6, no, 'process-no'));
  out.push(T(cx, top + 22 + (label.split('\n').length * 14) / 2, label, 'process-text', 14));
  if (status) out.push(T(cx, top + 22 + label.split('\n').length * 14 + 8, status, 'process-st'));
  return out.join('\n');
}
export function store(x, y, w, h, id, name, sub) {
  return [
    rect(x, y, w, h, 'store'),
    line(x + 46, y, x + 46, y + h, 'store'),
    T(x + 23, y + h / 2, id, 'store-id'),
    sub
      ? `  <text class="store-text" x="${x + 58}" y="${y + h / 2 - 4}">${esc(name)}</text>\n  <text class="store-text" x="${x + 58}" y="${y + h / 2 + 13}">${esc(sub)}</text>`
      : `  <text class="store-text" x="${x + 58}" y="${y + h / 2 + 4}">${esc(name)}</text>`,
  ].join('\n');
}

/** Arrow with optional label at (lx,ly). */
export function flow(pts, label, lx, ly, cls = 'flow') {
  const out = [P(pts, cls)];
  if (label) out.push(T(lx, ly, label, 'lbl', 14));
  return out.join('\n');
}
export const mid = (a, b, dx = 0, dy = 0) => [(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy];

// ------------------------------------------------------------ activity shapes
export const action = (cx, cy, w, h, label, cls = 'action') =>
  [rect(cx - w / 2, cy - h / 2, w, h, cls, 6), T(cx, cy, label, 'action-text', 15)].join('\n');
export const decision = (cx, cy, w, h, label, cls = 'decision') =>
  [poly([[cx, cy - h / 2], [cx + w / 2, cy], [cx, cy + h / 2], [cx - w / 2, cy]], cls), T(cx, cy, label, `${cls}-text`, 13)].join('\n');
export const terminal = (cx, cy, w, h, label) =>
  [rect(cx - w / 2, cy - h / 2, w, h, 'terminal', h / 2), T(cx, cy, label, 'terminal-text', 13)].join('\n');
export const startNode = (cx, cy) => circle(cx, cy, 11, 'node-start');
export const endNode = (cx, cy) => [circle(cx, cy, 13, 'node-end-o'), circle(cx, cy, 8, 'node-end-i')].join('\n');

// ---------------------------------------------------------- stick-figure actor
export function actor(cx, top, label, labelBelow = true) {
  const head = top + 14;
  return [
    circle(cx, head, 14, 'actor-head'),
    line(cx, head + 14, cx, head + 50, 'actor'),
    line(cx - 22, head + 28, cx + 22, head + 28, 'actor'),
    line(cx, head + 50, cx - 18, head + 78, 'actor'),
    line(cx, head + 50, cx + 18, head + 78, 'actor'),
    labelBelow ? T(cx, head + 100, label, 'actor-text', 15) : '',
  ].join('\n');
}
