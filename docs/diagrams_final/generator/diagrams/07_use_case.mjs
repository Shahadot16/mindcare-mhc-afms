import { doc, rect, ellipse, T, P, actor } from '../lib.mjs';

export default function () {
  const w = 1800, h = 1380;
  const b = [];
  const RX = 112, RY = 24;
  const A = 545, B = 900, C = 1255;
  const g = (k) => 470 + 62 * k; // column grid
  const edge = (cx, cy, rx, ry, tx, ty) => {
    const a = Math.atan2(ty - cy, tx - cx);
    const t = 1 / Math.sqrt((Math.cos(a) / rx) ** 2 + (Math.sin(a) / ry) ** 2);
    return [cx + t * Math.cos(a), cy + t * Math.sin(a)];
  };
  const ucs = [];
  const uc = (x, y, label, rx = RX) => { ucs.push([x, y, label, rx]); return [x, y, rx]; };
  const lines = [];
  const assoc = (anchor, u, side) => {
    const end = side === 'L' ? [u[0] - u[2], u[1]] : side === 'R' ? [u[0] + u[2], u[1]] : edge(u[0], u[1], u[2], RY, anchor[0], anchor[1]);
    lines.push(P([anchor, end], 'assoc'));
  };
  const incl = (from, to) => {
    const p1 = edge(from[0], from[1], from[2], RY, to[0], to[1]);
    const p2 = edge(to[0], to[1], to[2], RY, from[0], from[1]);
    lines.push(P([p1, p2], 'include'));
    lines.push(T((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 - 7, '«include»', 'stereo'));
  };

  // boundary
  b.push(rect(330, 230, 1140, 1090, 'boundary'));
  b.push(T(450, 256, 'MindCare System', 'boundary-text'));

  // actors
  b.push(actor(900, 70, 'Registered User'));
  b.push(actor(170, 348, 'Patient'));
  b.push(actor(1630, 348, 'Doctor'));
  const sy = g(9) + 31; // horizontal gap row for Staff / Admin shared use case
  b.push(actor(170, sy - 42, 'Staff'));
  b.push(actor(1630, sy - 42, 'Admin'));
  const PAT = [192, 390], DOC = [1608, 390], STF = [192, sy], ADM = [1608, sy];

  // generalisation tree (all roles are Registered Users)
  b.push(P([[170, 348], [170, 120]], 'gen'));
  b.push(P([[148, sy], [80, sy], [80, 120], [872, 120]], 'gen-end'));
  b.push(P([[1630, 348], [1630, 120]], 'gen'));
  b.push(P([[1652, sy], [1720, sy], [1720, 120], [928, 120]], 'gen-end'));

  // common use cases
  const common = ['Login', 'Reset Password', 'View Dashboard', 'View Notifications', 'Update Profile'];
  common.forEach((l, i) => {
    const u = uc(470 + i * 215, 305, l, 95);
    assoc([900, 196], u);
  });

  // shared Patient + Doctor (top of column B)
  const video = uc(B, 368, 'Join Video Consultation', 105);
  const chat = uc(B, 428, 'Chat (Doctor ↔ Patient)', 105);
  [video, chat].forEach((u) => { assoc(PAT, u); assoc(DOC, u); });

  // column A: Patient then Staff
  const pat = ['Register Account', 'Browse Doctors and Slots', 'Book Appointment', 'Accept / Reject Lab Test',
    'Log Daily Mood', 'Take PHQ-9 / GAD-7', 'Pay Invoice'].map((l, i) => uc(A, g(i), l));
  pat.forEach((u) => assoc(PAT, u, 'L'));
  const cancel = uc(A, g(7), 'Cancel Appointment');
  assoc(PAT, cancel, 'L'); assoc(STF, cancel, 'L');
  const stf = ['Approve Appointment', 'View All Appointments', 'Record Lab Test Result', 'Generate Invoice'].map((l, i) => uc(A, g(8 + i), l));
  stf.forEach((u) => assoc(STF, u, 'L'));

  // column C: Doctor then shared Doctor + Admin then Admin
  const doc_ = ['View Daily Schedule', 'Admit Patient to Video Call', 'Record Diagnosis and Prescription',
    'Suggest Lab Tests', 'Mark Video No-show'].map((l, i) => uc(C, g(i), l));
  doc_.forEach((u) => assoc(DOC, u, 'R'));
  const da = ['Review Risk Alert', 'View Patient Record', 'Manage Doctor Leave'].map((l, i) => uc(C, g(5 + i), l));
  da.forEach((u) => { assoc(DOC, u, 'R'); assoc(ADM, u, 'R'); });
  const adm = ['Manage Users', 'Set Doctor Schedule', 'Record Expenses', 'Generate and Pay Payroll',
    'View Finance and P&L', 'View Audit Log'].map((l, i) => uc(C, g(8 + i) + (i >= 2 ? 0 : 0), l));
  adm.forEach((u) => assoc(ADM, u, 'R'));

  // shared Staff + Admin
  const tests = uc(B, sy, 'Manage Test Catalogue', 105);
  assoc(STF, tests); assoc(ADM, tests);

  // includes (column B middle)
  const slot = uc(B, g(2), 'Check Slot Availability', 105);
  const notify = uc(B, g(5), 'Send Notification', 105);
  const audit = uc(B, g(6), 'Write Audit Log', 105);
  incl(pat[2], slot);
  incl(pat[5], notify);
  incl(da[2], notify);
  incl(pat[6], audit);
  incl(adm[0], audit);

  b.push(...lines);
  for (const [x, y, l, rx] of ucs) { b.push(ellipse(x, y, rx, RY, 'uc')); b.push(T(x, y, l, 'uc-text')); }

  return { name: 'mindcare_use_case', w, h, svg: doc({ w, h, title: 'MindCare Use Case Diagram', kind: 'uc', body: b }) };
}
