import { doc, entity, process, store, flow, onC } from '../lib.mjs';

export default function () {
  const w = 1900, h = 1240;
  const R1 = 230, R2 = 500, R3 = 770, R4 = 1040;
  const C1 = 640, C2 = 1300, r = 66, rBig = 80;
  const b = [];
  const xAt = (cx, cy, rr, y) => cx - Math.sqrt(rr * rr - (y - cy) ** 2); // left edge at y
  const xAtR = (cx, cy, rr, y) => cx + Math.sqrt(rr * rr - (y - cy) ** 2); // right edge at y

  // entities
  b.push(entity(50, R1 - 35, 200, 70, 'Patient'));
  b.push(entity(50, R2 - 35, 200, 70, 'Doctor'));
  b.push(entity(50, R3 - 35, 200, 70, 'Staff'));
  b.push(entity(50, R4 - 35, 200, 70, 'Admin'));
  b.push(entity(1480, 838, 220, 60, 'Email Service'));

  // processes
  b.push(process(C1, R1, r, '4.0', 'Wellbeing and\nRisk Screening'));
  b.push(process(C1, R2, rBig, '3.0', 'Appointment and\nConsultation\n(Central Process)'));
  b.push(process(C1, R3, r, '5.0', 'Billing and\nPayment'));
  b.push(process(C1, R4, r, '6.0', 'Finance and\nPayroll'));
  b.push(process(C2, R1, r, '1.0', 'Authentication\nand Access'));
  b.push(process(C2, R2, r, '2.0', 'User, Schedule\nand Catalogue Mgmt'));
  b.push(process(C2, R3, r, '7.0', 'Notifications\nand Chat'));
  b.push(process(C2, R4, r, '8.0', 'Audit\nLogging'));

  // data stores
  b.push(store(820, R1 - 80, 300, 50, 'D4', 'Wellbeing DB', 'mood_entries, assessments'));
  b.push(store(820, R2 - 80, 300, 50, 'D2', 'Appointment DB', 'appointments, suggested tests'));
  b.push(store(700, 880, 300, 50, 'D5', 'Billing DB', 'invoices, payments'));
  b.push(store(820, R4 - 80, 300, 50, 'D6', 'Finance DB', 'expenses, payroll_runs'));
  b.push(store(1440, 340, 400, 50, 'D1', 'User Database', 'users, roles, schedules, salary'));
  b.push(store(1440, 530, 400, 50, 'D3', 'Clinic Configuration', 'medical_tests, doctor_leaves'));
  b.push(store(1440, R3 - 80, 400, 50, 'D7', 'Communication DB', 'notifications, messages'));
  b.push(store(1440, R4 - 80, 400, 50, 'D8', 'Audit Logs', 'actor, action, entity, ip, created_at'));

  // ---- Patient
  b.push(flow([[120, R1 - 35], [120, 85], [C2 - 15, 85], [C2 - 15, R1 - Math.sqrt(r * r - 225)]], 'Login / registration details (all users)', 700, 74));
  b.push(flow([[C2 + 15, R1 - Math.sqrt(r * r - 225)], [C2 + 15, 108], [170, 108], [170, R1 - 35]], 'Signed JWT and role', 700, 121));
  b.push(flow([[250, R1 - 12], [xAt(C1, R1, r, R1 - 12), R1 - 12]], 'Mood check-in, PHQ-9 / GAD-7 answers', 410, R1 - 27));
  b.push(flow([[xAt(C1, R1, r, R1 + 18), R1 + 18], [250, R1 + 18]], 'Scores, severity, trend charts', 410, R1 + 33));
  const p3a = onC(C1, R2, rBig, 152), p3b = onC(C1, R2, rBig, 138);
  b.push(flow([[215, R1 + 35], p3a], 'Book / cancel visit,\naccept or reject tests', 222, 333));
  b.push(flow([p3b, [250, R1 + 30]], 'Visit status,\nprescription', 505, 378));
  b.push(flow([[50, R1 + 20], [30, R1 + 20], [30, 715], [C1 - Math.sqrt(r * r - 55 * 55), 715]], 'Payment method and details', 140, 703));

  // ---- Doctor
  b.push(flow([[250, R2 - 12], [xAt(C1, R2, rBig, R2 - 12), R2 - 12]], 'Diagnosis, prescription,\nfollow-up, suggested tests', 405, R2 - 37));
  b.push(flow([[xAt(C1, R2, rBig, R2 + 20), R2 + 20], [250, R2 + 20]], 'Daily schedule,\npatient records', 405, R2 + 45));
  const p4a = onC(C1, R1, r, 214), p4b = onC(C1, R1, r, 228);
  b.push(flow([p4a, [235, R2 - 35]], 'Risk alerts', 298, 408));
  b.push(flow([[250, R2 - 26], p4b], 'Alert review', 560, 318));

  // ---- Staff
  const p3c = onC(C1, R2, rBig, 222), p3d = onC(C1, R2, rBig, 240);
  b.push(flow([[250, R3 - 20], p3c], 'Approve / cancel visit,\nlab test results', 372, 645));
  b.push(flow([p3d, [250, R3]], 'Booking and lab queue', 525, 640));
  b.push(flow([[250, R3 + 15], [xAt(C1, R3, r, R3 + 15), R3 + 15]], 'Generate invoice', 410, R3 + 30));

  // ---- Admin
  b.push(flow([[250, R4 - 15], [xAt(C1, R4, r, R4 - 15), R4 - 15]], 'Expenses, payroll month', 410, R4 - 30));
  b.push(flow([[xAt(C1, R4, r, R4 + 20), R4 + 20], [250, R4 + 20]], 'Revenue, P&L, CSV reports', 410, R4 + 35));
  b.push(flow([[150, R4 + 35], [150, 1180], [1200, 1180], [1200, R2 + 22], [xAt(C2, R2, r, R2 + 22), R2 + 22]], 'Users, doctor schedules, leave, test catalogue', 680, 1168));

  // ---- process <-> store
  b.push(flow([onC(C1, R1, r, 28), [820, R1 - 55]], 'Save entry', 745, R1 - 58));
  b.push(flow([onC(C1, R2, rBig, 28), [820, R2 - 55]], 'Save visit', 755, R2 - 58));
  b.push(flow([[C1 + 40, R3 + 53], [760, 880]], 'Invoices, payments', 770, 852));
  b.push(flow([[790, 930], onC(C1, R4, r, 62)], 'Paid revenue', 765, 958));
  b.push(flow([onC(C1, R4, r, 30), [820, R4 - 55]], 'Save run', 755, R4 - 58));
  b.push(flow([onC(C2, R1, r, -35), [1500, 340]], 'Validate user', 1450, 290));
  b.push(flow([onC(C2, R2, r, 35), [1500, 390]], 'Write user record', 1440, 436));
  b.push(flow([onC(C2, R2, r, -30), [1440, 555]], 'Save config', 1395, 572));
  b.push(flow([onC(C2, R3, r, 30), [1440, R3 - 55]], 'Save', 1395, 718));
  b.push(flow([onC(C2, R3, r, -35), [1480, 860]], 'Reminders, bills,\nreceipts, reset links', 1390, 880));
  b.push(flow([onC(C2, R4, r, 30), [1440, R4 - 55]], 'Write entry', 1390, R4 - 70));

  // ---- process <-> process
  b.push(flow([[C1, R2 + rBig], [C1, R3 - r]], 'Completed visit', C1 + 48, 652));
  b.push(flow([[xAt(C2, R2, r, R2 - 15), R2 - 15], [xAtR(C1, R2, rBig, R2 - 15), R2 - 15]], 'Schedules, leave, test catalogue', 975, R2 - 2));
  b.push(flow([onC(C1, R2, rBig, -22), onC(C2, R3, r, 158)], 'Status events', 1010, 640));
  b.push(flow([[xAtR(C1, R3, r, R3 - 10), R3 - 10], [xAt(C2, R3, r, R3 - 10), R3 - 10]], 'Bill and payment events', 1060, R3 - 22));
  b.push(flow([onC(C1, R2, rBig, -38), onC(C2, R4, r, 150)], 'Sensitive actions', 1095, 905));
  b.push(flow([[xAtR(C1, R4, r, R4 + 20), R4 + 20], [xAt(C2, R4, r, R4 + 20), R4 + 20]], 'Payroll and expense actions', 960, R4 + 35));

  return { name: 'dfd_level_1', w, h, svg: doc({ w, h, title: 'DFD Level 1 — System Overview', kind: 'dfd', body: b }) };
}
