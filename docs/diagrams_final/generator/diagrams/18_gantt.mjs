import { doc, rect, line, circle, T, esc } from '../lib.mjs';

export default function () {
  const w = 1420, h = 640;
  const X0 = 385, WK = 85.4, ROW = 104, TOP = 100;
  const phases = [
    ['Requirements Gathering', '& System Design', 1, 2, '#3f3f3f'],
    ['Database Design &', 'Backend API', 3, 5, '#5f5f5f'],
    ['Core Modules (Booking,', 'Clinical, Billing)', 5, 8, '#7f7f7f'],
    ['Video Calls, Wellbeing', '& Finance Modules', 8, 10, '#9f9f9f'],
    ['Testing, QA, and', 'Deployment Prep', 10, 12, '#bfbfbf'],
  ];
  const b = [];

  b.push(rect(10, 10, 186, 90, 'hdr'), T(103, 56, 'Phase', 'hdr-text'));
  b.push(rect(196, 10, 189, 90, 'hdr'), T(290, 56, 'Description', 'hdr-text'));
  b.push(rect(X0, 10, WK * 12, 48, 'hdr'), T(X0 + WK * 6, 35, 'Timeline (Weeks)', 'hdr-text'));
  for (let i = 0; i < 12; i++) b.push(rect(X0 + WK * i, 58, WK, 42, 'sub'), T(X0 + WK * i + WK / 2, 80, String(i + 1), 'sub-text'));
  for (let i = 1; i < 12; i++) b.push(line(X0 + WK * i, TOP, X0 + WK * i, TOP + ROW * 5, 'grid'));
  for (let r = 1; r < 5; r++) b.push(line(10, TOP + ROW * r, 1410, TOP + ROW * r, 'row-line'));

  phases.forEach(([d1, d2, from, to, fill], i) => {
    const cy = TOP + ROW * i + ROW / 2;
    b.push(circle(48, cy, 21, 'icon'), T(48, cy, String(i + 1), 'icon-text'));
    b.push(`  <text class="phase" x="82" y="${cy}">Phase ${i + 1}</text>`);
    b.push(`  <text class="desc" x="208" y="${cy - 9}">${esc(d1)}</text>`, `  <text class="desc" x="208" y="${cy + 11}">${esc(d2)}</text>`);
    const x = X0 + WK * (from - 1);
    b.push(`  <rect class="bar" x="${x.toFixed(1)}" y="${cy - 23}" width="${(WK * (to - from + 1) - (to === 12 ? 2.8 : 0)).toFixed(1)}" height="46" fill="${fill}"/>`);
  });

  b.push(line(196, 10, 196, 620, 'col-line'), line(X0, 10, X0, 620, 'col-line'));
  b.push(rect(10, 10, 1400, 610, 'border'));

  return { name: 'project_timeline_gantt', w, h, svg: doc({ w, h, kind: 'gantt', body: b, frame: false }) };
}
