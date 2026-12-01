import { doc, entity, circle, line, T, flow, onC } from '../lib.mjs';

export default function () {
  const w = 1300, h = 950;
  const cx = 650, cy = 495, r = 135;
  const b = [];

  // central process
  b.push(circle(cx, cy, r, 'process'));
  b.push(T(cx, cy - 62, '0', 'process-no'));
  const dy = 38, half = Math.sqrt(r * r - dy * dy);
  b.push(line(cx - half, cy - dy, cx + half, cy - dy, 'pline'));
  b.push(T(cx, cy + 12, 'MindCare\nSystem', 'process-big', 20));

  // external entities
  b.push(entity(100, 150, 220, 80, 'Doctor', true));
  b.push(entity(980, 150, 220, 80, 'Staff\n(Front Desk / Lab / Billing)', true));
  b.push(entity(70, 455, 220, 80, 'Patient', true));
  b.push(entity(1010, 455, 220, 80, 'Admin', true));
  b.push(entity(540, 800, 220, 80, 'Email Service\n(SMTP)', true));

  const xL = cx - Math.sqrt(r * r - 20 * 20), xR = cx + Math.sqrt(r * r - 20 * 20);

  // Patient
  b.push(flow([[290, cy - 20], [xL, cy - 20]], 'Registration, bookings, mood logs,\nPHQ-9 / GAD-7, payments', 403, cy - 50));
  b.push(flow([[xL, cy + 20], [290, cy + 20]], 'Appointment status, prescriptions,\ninvoices, receipts, chat', 403, cy + 50));

  // Admin
  b.push(flow([[1010, cy - 20], [xR, cy - 20]], 'Users, schedules, tests,\nexpenses, payroll runs', 897, cy - 50));
  b.push(flow([[xR, cy + 20], [1010, cy + 20]], 'Revenue, P&L reports,\naudit log', 897, cy + 50));

  // Doctor (top-left)
  const dIn = onC(cx, cy, r, 140), dOut = onC(cx, cy, r, 124);
  b.push(flow([[285, 230], dIn], 'Diagnosis, prescriptions, tests,\nleave days, risk reviews', 362, 352));
  b.push(flow([dOut, [320, 200]], 'Daily schedule, patient records,\nrisk alerts, chat', 500, 262));

  // Staff (top-right)
  const sIn = onC(cx, cy, r, 40), sOut = onC(cx, cy, r, 56);
  b.push(flow([[1015, 230], sIn], 'Approvals, lab results,\ninvoice generation', 938, 352));
  b.push(flow([sOut, [980, 200]], 'Booking queue, lab queue,\nunbilled visits', 800, 262));

  // Email
  b.push(flow([[cx, cy + r], [cx, 800]], 'Reminders, bills, receipts,\npassword reset links', 760, 715));

  return { name: 'dfd_level_0', w, h, svg: doc({ w, h, title: 'DFD Level 0 — Context Diagram', kind: 'dfd', body: b }) };
}
