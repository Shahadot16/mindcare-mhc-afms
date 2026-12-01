// Converts the generated Use Case + Activity SVGs into ONE editable draw.io file (one page per diagram).
// Shapes become native draw.io shapes (rounded boxes, rhombus, UML actor, ellipses) and arrows become edges.
// Usage: node to_drawio.mjs  -> writes <project root>/MindCare_UseCase_Activity_Diagrams.drawio
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, '..', '..', '..', 'MindCare_UseCase_Activity_Diagrams.drawio');
const PAGES = [
  ['07_use_case.mjs', 'Use Case'],
  ['12_activity_appointment.mjs', 'Activity - Appointment'],
  ['13_activity_security.mjs', 'Activity - Auth & Security'],
  ['14_activity_admin.mjs', 'Activity - System Admin'],
  ['15_activity_wellbeing.mjs', 'Activity - Wellbeing & Risk'],
  ['16_activity_video.mjs', 'Activity - Video Consultation'],
  ['17_activity_billing.mjs', 'Activity - Billing & Payment'],
];

// font info per text class: [size, bold, italic, colour, baseline-is-middle]
const FONT = {
  title: [22, 1, 0, '#000000', 0], 'part-text': [13, 1, 0, '#000000', 0],
  'action-text': [12, 0, 0, '#000000', 1], 'decision-text': [11, 0, 0, '#000000', 1], 'terminal-text': [11, 1, 0, '#000000', 1],
  lbl: [11, 0, 0, '#000000', 0], st: [10, 0, 1, '#333333', 0],
  'uc-text': [11, 0, 0, '#000000', 1], 'actor-text': [12, 1, 0, '#000000', 0], 'boundary-text': [14, 1, 0, '#000000', 0],
  stereo: [10, 0, 1, '#000000', 0],
};
const LABEL_OF = { 'action-text': 1, 'decision-text': 1, 'terminal-text': 1, 'uc-text': 1, 'boundary-text': 1 };

const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = (lines) => lines.map((l) => l.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')).join('<br>');
const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const fontStyle = ([size, bold, italic, color]) => `fontFamily=Arial;fontSize=${size};fontStyle=${bold + italic * 2};fontColor=${color};`;

function convert(svg) {
  const shapes = [], texts = [], edges = [], actors = [];
  let ends = 0;
  for (const m of svg.matchAll(/<(rect|ellipse|circle|polygon|path|line|text)\b([^>]*?)\/?>(?:([^<]*)<\/text>)?/g)) {
    const [, tag, rest, content] = m;
    const a = attrs(rest);
    const cls = a.class;
    if (tag === 'text') {
      const t = { cls, x: +a.x, y: +a.y, lines: [unesc(content)] };
      const prev = texts[texts.length - 1];
      if (prev && prev.cls === cls && prev.x === t.x && t.y - prev.lastY > 0 && t.y - prev.lastY <= 16) { prev.lines.push(t.lines[0]); prev.lastY = t.y; } else { t.firstY = t.y; t.lastY = t.y; texts.push(t); }
    } else if (tag === 'rect') {
      if (['page', 'frame'].includes(cls)) continue;
      const kind = { action: 'action', 'action-grey': 'action-grey', terminal: 'terminal', boundary: 'boundary' }[cls];
      if (kind) shapes.push({ kind, x: +a.x, y: +a.y, w: +a.width, h: +a.height, label: [] });
    } else if (tag === 'polygon') {
      const pts = a.points.trim().split(/\s+/).map((p) => p.split(',').map(Number));
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      shapes.push({ kind: 'decision', x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), label: [] });
    } else if (tag === 'ellipse') {
      shapes.push({ kind: 'uc', x: +a.cx - +a.rx, y: +a.cy - +a.ry, w: 2 * +a.rx, h: 2 * +a.ry, label: [] });
    } else if (tag === 'circle') {
      if (cls === 'node-start') shapes.push({ kind: 'start', x: +a.cx - 11, y: +a.cy - 11, w: 22, h: 22, label: [] });
      else if (cls === 'node-end-o') { ends++; shapes.push({ kind: 'end', x: +a.cx - 13, y: +a.cy - 13, w: 26, h: 26, label: [] }); }
      else if (cls === 'actor-head') actors.push({ cx: +a.cx, cy: +a.cy });
    } else if (tag === 'path' || tag === 'line') {
      if (cls === 'actor') continue;
      const pts = tag === 'line' ? [[+a.x1, +a.y1], [+a.x2, +a.y2]] : [...a.d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((p) => [+p[1], +p[2]]);
      const noArrow = (a.style || '').includes('marker-end:none');
      edges.push({ cls, pts, noArrow });
    }
  }

  // attach in-shape text as the shape's own label (smallest containing shape wins)
  const free = [];
  for (const t of texts) {
    const f = FONT[t.cls] || [11, 0, 0, '#000000', 0];
    const cy = f[4] ? (t.firstY + t.lastY) / 2 : t.firstY - 4;
    let best = null;
    if (LABEL_OF[t.cls]) {
      for (const s of shapes) {
        if (t.x >= s.x && t.x <= s.x + s.w && cy >= s.y && cy <= s.y + s.h && (!best || s.w * s.h < best.w * best.h)) best = s;
      }
    }
    if (best) { best.label.push(...t.lines); best.font = f; } else free.push(t);
  }

  const cells = [];
  let id = 2;
  const vertex = (value, style, x, y, w, h) => cells.push(`<mxCell id="c${id++}" value="${xml(value)}" style="${style}" vertex="1" parent="1"><mxGeometry x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" as="geometry"/></mxCell>`);

  // partition / generalisation lines first so they sit underneath
  for (const e of edges) {
    const base = 'html=1;rounded=0;endArrow=none;';
    let style;
    switch (e.cls) {
      case 'part-line': style = `${base}dashed=1;dashPattern=6 5;strokeColor=#999999;strokeWidth=1;`; break;
      case 'flow': style = e.noArrow ? `${base}strokeWidth=1.5;` : 'html=1;rounded=0;endArrow=block;endFill=1;endSize=7;strokeWidth=1.5;'; break;
      case 'alt': style = 'html=1;rounded=0;dashed=1;dashPattern=7 4;endArrow=open;endSize=8;strokeWidth=1.3;'; break;
      case 'include': style = 'html=1;rounded=0;dashed=1;dashPattern=6 4;endArrow=open;endSize=8;strokeWidth=1.1;'; break;
      case 'gen-end': style = 'html=1;rounded=0;endArrow=block;endFill=0;endSize=12;strokeWidth=1.2;'; break;
      case 'gen': style = `${base}strokeWidth=1.2;`; break;
      case 'assoc': style = `${base}strokeWidth=1.1;`; break;
      default: style = `${base}strokeWidth=1;`;
    }
    const [s, ...rest] = e.pts;
    const t = rest.pop();
    const way = rest.length ? `<Array as="points">${rest.map((p) => `<mxPoint x="${p[0]}" y="${p[1]}"/>`).join('')}</Array>` : '';
    cells.push(`<mxCell id="c${id++}" style="${style}strokeColor=${e.cls === 'part-line' ? '#999999' : '#000000'};" edge="1" parent="1"><mxGeometry relative="1" as="geometry"><mxPoint x="${s[0]}" y="${s[1]}" as="sourcePoint"/><mxPoint x="${t[0]}" y="${t[1]}" as="targetPoint"/>${way}</mxGeometry></mxCell>`);
  }

  // boundary first (behind use cases), then everything else
  shapes.sort((p, q) => (q.kind === 'boundary') - (p.kind === 'boundary'));
  for (const s of shapes) {
    const lf = fontStyle(s.font || [11, 0, 0, '#000000']);
    const common = `html=1;whiteSpace=wrap;strokeColor=#000000;${lf}`;
    switch (s.kind) {
      case 'action': vertex(html(s.label), `rounded=1;arcSize=12;fillColor=#ffffff;strokeWidth=1.6;${common}`, s.x, s.y, s.w, s.h); break;
      case 'action-grey': vertex(html(s.label), `rounded=1;arcSize=12;fillColor=#f0f0f0;strokeWidth=1.6;${common}`, s.x, s.y, s.w, s.h); break;
      case 'terminal': vertex(html(s.label), `rounded=1;arcSize=50;fillColor=#f0f0f0;strokeWidth=1.6;${common}`, s.x, s.y, s.w, s.h); break;
      case 'decision': vertex(html(s.label), `rhombus;fillColor=#ffffff;strokeWidth=1.6;${common}`, s.x, s.y, s.w, s.h); break;
      case 'uc': vertex(html(s.label), `ellipse;fillColor=#ffffff;strokeWidth=1.4;${common}`, s.x, s.y, s.w, s.h); break;
      case 'boundary': vertex(html(s.label), `rounded=0;fillColor=none;strokeWidth=1.6;verticalAlign=top;align=left;spacingLeft=60;spacingTop=8;${common}`, s.x, s.y, s.w, s.h); break;
      case 'start': vertex('', 'ellipse;html=1;fillColor=#000000;strokeColor=#000000;', s.x, s.y, s.w, s.h); break;
      case 'end': vertex('', 'ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;strokeWidth=1.6;', s.x, s.y, s.w, s.h); break;
    }
  }

  // UML actors (stick figure + name below)
  for (const a of actors) {
    const lbl = free.findIndex((t) => t.cls === 'actor-text' && Math.abs(t.x - a.cx) < 2 && t.firstY > a.cy);
    const name = lbl >= 0 ? free.splice(lbl, 1)[0].lines : [];
    vertex(html(name), `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.6;${fontStyle(FONT['actor-text'])}`, a.cx - 22, a.cy - 14, 44, 78);
  }

  // free-standing text (titles, edge labels, notes)
  for (const t of free) {
    const f = FONT[t.cls] || [11, 0, 0, '#000000', 0];
    const size = f[0];
    const wdt = Math.max(...t.lines.map((l) => l.length)) * size * 0.56 + 12;
    const hgt = t.lines.length * (size + 4) + 4;
    const top = f[4] ? (t.firstY + t.lastY) / 2 - hgt / 2 : t.firstY - size - 2;
    vertex(html(t.lines), `text;html=1;align=center;verticalAlign=middle;resizable=1;labelBackgroundColor=#ffffff;${fontStyle(f)}`, t.x - wdt / 2, top, wdt, hgt);
  }
  return cells;
}

const diagrams = [];
for (const [file, name] of PAGES) {
  const mod = await import(pathToFileURL(join(here, 'diagrams', file)).href);
  const { svg, w, h } = mod.default();
  const cells = convert(svg);
  diagrams.push(`  <diagram id="p${diagrams.length + 1}" name="${xml(name)}">
    <mxGraphModel dx="${w}" dy="${h}" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="${w}" pageHeight="${h}" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${cells.join('\n        ')}
      </root>
    </mxGraphModel>
  </diagram>`);
  console.log(`${name}: ${cells.length} cells`);
}
writeFileSync(OUT, `<mxfile host="app.diagrams.net" type="device">\n${diagrams.join('\n')}\n</mxfile>\n`);
console.log('wrote', OUT);
