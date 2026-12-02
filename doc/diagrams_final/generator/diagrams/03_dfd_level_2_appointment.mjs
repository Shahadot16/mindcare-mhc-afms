import { doc, entity, process, store, flow, towards, mid } from '../lib.mjs';

export default function () {
  const w = 1640, h = 1700;
  const cx = 560, r = 84;
  const Y = { 1: 200, 2: 410, 3: 620, 4: 830, 5: 1040, 6: 1250, 7: 1460 };
  const b = [];
  const lf = (a, c, label, dx = 0, dy = -14) => { const m = mid(a, c, dx, dy); return flow([a, c], label, m[0], m[1]); };
  const toP = (n, tx, ty) => towards(cx, Y[n], r, tx, ty);

  // processes
  b.push(process(cx, Y[1], r, '3.1', 'Check Slot\nand Book', 'Pending'));
  b.push(process(cx, Y[2], r, '3.2', 'Approve or\nCancel Visit', 'Approved / Cancelled'));
  b.push(process(cx, Y[3], r, '3.3', 'Conduct Visit', 'In-person / Video call'));
  b.push(process(cx, Y[4], r, '3.4', 'Record Diagnosis\nand Prescription', 'Completed'));
  b.push(process(cx, Y[5], r, '3.5', 'Suggest and\nRespond to Tests', 'Suggested / Accepted'));
  b.push(process(cx, Y[6], r, '3.6', 'Process\nLab Tests', 'Test Completed'));
  b.push(process(cx, Y[7], r, '3.7', 'Notify and Hand\nOver to Billing', 'Ready to bill'));
  for (let n = 1; n < 7; n++) b.push(flow([[cx, Y[n] + r], [cx, Y[n + 1] - r]]));

  // external entities
  const E = (y, label) => entity(70, y - 35, 220, 70, label);
  b.push(E(Y[1], 'Patient'));
  b.push(E(Y[2], 'Front Desk Staff'));
  b.push(E((Y[3] + Y[4]) / 2, 'Doctor'));
  b.push(E(Y[5], 'Patient'));
  b.push(E(Y[6], 'Lab Staff'));

  b.push(lf([290, Y[1]], [cx - r, Y[1]], 'Doctor, date, slot, mode'));
  b.push(lf([290, Y[2]], [cx - r, Y[2]], 'Approve / cancel'));
  const dY = (Y[3] + Y[4]) / 2;
  b.push(lf([290, dY - 15], toP(3, 290, dY - 15), 'Admit patient,\nWebRTC call', -20, -22));
  b.push(lf([290, dY + 15], toP(4, 290, dY + 15), 'Diagnosis, prescription,\nfollow-up date, tests', -20, 26));
  b.push(lf([290, Y[5]], [cx - r, Y[5]], 'Accept / reject test'));
  b.push(lf([290, Y[6]], [cx - r, Y[6]], 'Test result'));

  // data stores
  const SX = 1000, SW = 400, SH = 56;
  const S = (y, id, name, sub) => store(SX, y - SH / 2, SW, SH, id, name, sub);
  b.push(S(110, 'D1', 'User Database', 'doctor schedule, video hours, fee'));
  b.push(S(250, 'D3', 'Clinic Configuration', 'doctor_leaves'));
  b.push(S(470, 'D2', 'Appointment DB', 'appointments (unique doctor + slot)'));
  b.push(S(960, 'D3', 'Clinic Configuration', 'medical_tests (name, price)'));
  b.push(S(1150, 'D2', 'Appointment DB', 'diagnosis, prescription, tests[]'));
  b.push(S(1400, 'D7', 'Communication DB', 'notifications (Socket.io)'));
  b.push(process(1200, 1590, 70, '5.0', 'Billing and\nPayment'));

  // store flows
  b.push(lf([SX, 110], toP(1, SX, 110), 'Working days and hours', 40, -12));
  b.push(lf([SX, 250], toP(1, SX, 250), 'Leave days', 30, -12));
  b.push(lf(toP(1, SX, 455), [SX, 455], 'Save booking', 20, -8));
  b.push(lf(toP(2, SX, 470), [SX, 470], 'Update status, free slot'));
  b.push(lf(toP(3, SX, 485), [SX, 485], 'Call start / end, duration', 10, 14));
  b.push(lf(toP(4, SX, 1135), [SX, 1135], 'Save diagnosis and notes', -70, 12));
  b.push(lf([SX, 960], toP(5, SX, 960), 'Test catalogue and price', 115, -38));
  b.push(lf(toP(5, SX, 1150), [SX, 1150], 'Test status', 10, 14));
  b.push(lf(toP(6, SX, 1165), [SX, 1165], 'Result, completed at', 10, 18));
  b.push(lf(toP(7, SX, 1400), [SX, 1400], 'Notify patient,\ndoctor and staff', 0, -22));
  b.push(lf(toP(7, 1130, 1590), [1130, 1590], 'Completed, unbilled visit', 0, 16));

  return {
    name: 'dfd_level_2_appointment', w, h,
    svg: doc({ w, h, title: 'DFD Level 2 — Appointment and Consultation (Process 3.0)', kind: 'dfd', body: b }),
  };
}
