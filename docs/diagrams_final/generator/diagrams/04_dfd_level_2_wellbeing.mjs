import { doc, entity, process, store, flow, towards, mid } from '../lib.mjs';

export default function () {
  const w = 1640, h = 1470;
  const cx = 560, r = 84;
  const Y = { 1: 190, 2: 400, 3: 610, 4: 820, 5: 1030, 6: 1240 };
  const b = [];
  const lf = (a, c, label, dx = 0, dy = -14) => { const m = mid(a, c, dx, dy); return flow([a, c], label, m[0], m[1]); };
  const toP = (n, tx, ty) => towards(cx, Y[n], r, tx, ty);

  b.push(process(cx, Y[1], r, '4.1', 'Record Daily\nMood Check-in', 'one entry per day'));
  b.push(process(cx, Y[2], r, '4.2', 'Score Assessment\n(PHQ-9 / GAD-7)', 'score + severity band'));
  b.push(process(cx, Y[3], r, '4.3', 'Screen for Risk', 'item 9 > 0 or score ≥ 15'));
  b.push(process(cx, Y[4], r, '4.4', 'Raise Alerts', 'high priority'));
  b.push(process(cx, Y[5], r, '4.5', 'Review Risk\nAlert', 'reviewed'));
  b.push(process(cx, Y[6], r, '4.6', 'View Patient\nRecord', 'own patients only'));
  for (const n of [2, 3, 4]) b.push(flow([[cx, Y[n] + r], [cx, Y[n + 1] - r]]));

  // entities
  const E = (y, label) => entity(70, y - 35, 220, 70, label);
  const pY = (Y[1] + Y[2]) / 2;
  b.push(E(pY, 'Patient'));
  b.push(lf([290, pY - 22], toP(1, 290, pY - 22), 'Mood, emotions, sleep,\nanxiety, journal note', -30, -26));
  b.push(lf([290, pY + 15], toP(2, 290, pY + 15), 'Answers (0–3 per item)', 10, -14));
  b.push(flow([[cx - r, Y[2]], [180, Y[2]], [180, pY + 35]], 'Score, severity, trend chart', 330, Y[2] + 15));
  b.push(E(Y[4], 'Treating Doctors\nand Admins'));
  b.push(lf([cx - r, Y[4]], [290, Y[4]], 'Risk alert (live toast + bell)'));
  b.push(E(Y[5], 'Doctor / Admin'));
  b.push(lf([290, Y[5]], [cx - r, Y[5]], 'Mark alert reviewed'));
  b.push(E(Y[6], 'Doctor'));
  b.push(lf([290, Y[6] - 15], [cx - r + 1, Y[6] - 15], 'Patient ID'));
  b.push(lf([cx - r + 1, Y[6] + 15], [290, Y[6] + 15], 'Mood trend, scores,\nvisit history', 0, 36));

  // stores
  const SX = 1000, SW = 400, SH = 56;
  const S = (y, id, name, sub) => store(SX, y - SH / 2, SW, SH, id, name, sub);
  b.push(S(pY, 'D4', 'Wellbeing DB', 'mood_entries, assessments'));
  b.push(S(Y[3], 'D2', 'Appointment DB', 'patient’s non-cancelled visits'));
  b.push(S(Y[4], 'D7', 'Communication DB', 'notifications (type = risk)'));
  b.push(S(1000, 'D4', 'Wellbeing DB', 'assessments (riskFlag)'));
  b.push(S(1130, 'D8', 'Audit Logs', 'assessment.review, patient.record.view'));
  b.push(S(Y[6], 'D4', 'Wellbeing DB', 'mood_entries, assessments'));
  b.push(S(1370, 'D2', 'Appointment DB', 'visits, diagnosis, prescriptions'));

  b.push(lf(toP(1, SX, pY - 15), [SX, pY - 15], 'Upsert today’s entry', 30, -10));
  b.push(lf(toP(2, SX, pY + 15), [SX, pY + 15], 'Save score, severity, riskFlag', 30, 16));
  b.push(lf([SX, Y[3]], [cx + r, Y[3]], 'Treating doctors'));
  b.push(lf([cx + r, Y[4]], [SX, Y[4]], 'Save high-priority alert'));
  b.push(lf(toP(5, SX, 1000), [SX, 1000], 'reviewedBy, reviewedAt', 20, -12));
  b.push(lf(toP(5, SX, 1118), [SX, 1118], 'Log review', 40, -14));
  b.push(lf(toP(6, SX, 1142), [SX, 1142], 'Log record view', 40, 16));
  b.push(lf([SX, Y[6]], [cx + r, Y[6]], 'Mood and score history'));
  b.push(lf([SX, 1370], toP(6, SX, 1370), 'Visit history', 0, 16));

  return {
    name: 'dfd_level_2_wellbeing', w, h,
    svg: doc({ w, h, title: 'DFD Level 2 — Wellbeing and Risk Screening (Process 4.0)', kind: 'dfd', body: b }),
  };
}
