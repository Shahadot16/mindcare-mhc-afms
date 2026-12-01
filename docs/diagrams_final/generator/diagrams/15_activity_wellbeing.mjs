import { doc, line, T, P, action, decision, terminal, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1300, h = 1170;
  const PA = 230, SY = 650, DR = 1070;
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));

  [['Patient', PA], ['System', SY], ['Treating Doctor / Admin', DR]].forEach(([t, x]) => b.push(T(x, 100, t, 'part-text')));
  [440, 860].forEach((x) => b.push(line(x, 115, x, h - 30, 'part-line')));

  // patient
  b.push(startNode(PA, 145));
  b.push(action(PA, 210, 200, 48, 'Open Wellbeing Page'));
  fl([[PA, 156], [PA, 186]]);
  b.push(decision(PA, 305, 150, 76, 'Check-in type?'));
  fl([[PA, 234], [PA, 267]]);
  b.push(action(120, 420, 180, 52, 'Choose PHQ-9\nor GAD-7'));
  fl([[PA - 75, 305], [120, 305], [120, 394]], 'Assessment', 105, 295);
  b.push(action(340, 420, 180, 52, 'Log Mood (1–5),\nEmotions, Sleep, Anxiety'));
  fl([[PA + 75, 305], [340, 305], [340, 394]], 'Daily mood', 360, 295);
  b.push(action(120, 515, 180, 52, 'Answer Each Item\n(0–3 scale)'));
  fl([[120, 446], [120, 489]]);

  // system: mood branch
  b.push(action(SY, 420, 200, 52, 'Upsert Today’s Entry\n(one per day)'));
  fl([[430, 420], [SY - 100, 420]]);
  b.push(action(SY, 510, 200, 48, 'Refresh 35-day\nMood Trend'));
  fl([[SY, 446], [SY, 486]]);
  b.push(endNode(SY + 160, 510));
  fl([[SY + 100, 510], [SY + 147, 510]]);

  // system: assessment branch
  b.push(action(SY, 610, 210, 52, 'Compute Score and\nSeverity Band'));
  fl([[120, 541], [120, 610], [SY - 105, 610]]);
  b.push(action(SY, 700, 210, 48, 'Save Assessment'));
  fl([[SY, 636], [SY, 676]]);
  b.push(decision(SY, 795, 170, 80, 'PHQ-9 item 9\nanswered > 0?'));
  fl([[SY, 724], [SY, 755]]);
  b.push(decision(SY, 915, 170, 80, 'Score ≥ 15?'));
  fl([[SY, 835], [SY, 875]], 'No', SY + 16, 856);

  // doctor / admin
  b.push(action(DR, 795, 210, 52, 'Receive High-Priority\nRisk Alert (toast + bell)'));
  fl([[SY + 85, 795], [DR - 105, 795]], 'Yes — riskFlag = true', 860, 785);
  st(860, 813, 'treating doctors + admins');
  b.push(action(DR, 915, 210, 52, 'Open Patient Record\n(mood, scores, visits)'));
  fl([[DR, 821], [DR, 889]]);
  fl([[SY + 85, 915], [DR - 105, 915]], 'Yes — notify doctors', 860, 905);
  b.push(action(DR, 1015, 210, 52, 'Mark Alert Reviewed\n(reviewedBy, reviewedAt)'));
  fl([[DR, 941], [DR, 989]]);
  st(DR + 78, 1060, 'audit: assessment.review');
  b.push(terminal(DR, 1100, 190, 40, 'FOLLOW-UP PLANNED'));
  fl([[DR, 1041], [DR, 1080]]);

  // patient result
  b.push(action(PA, 1015, 200, 52, 'View Score, Severity\nand Trend Chart'));
  fl([[SY, 955], [SY, 1015], [PA + 100, 1015]], 'No', SY + 16, 980);
  b.push(endNode(PA, 1100));
  fl([[PA, 1041], [PA, 1087]]);

  return { name: 'activity_diagram_wellbeing_risk', w, h, svg: doc({ w, h, title: 'Activity Diagram — Wellbeing Check-in and Risk Alert', kind: 'activity', body: b }) };
}
