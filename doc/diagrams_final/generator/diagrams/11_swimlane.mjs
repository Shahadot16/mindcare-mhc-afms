import { doc, rect, poly, T, P } from '../lib.mjs';

export default function () {
  const w = 1634, h = 1560;
  const LW = 222, X0 = 40, TOP = 90, HEAD = 54, BOT = h - 40;
  const lanes = ['Patient', 'Front Desk Staff', 'Doctor', 'Lab Staff', 'Billing Staff', 'System / Audit', 'Final State'];
  const cx = (i) => X0 + LW * i + LW / 2;
  const [PA, FD, DR, LB, BL, SY, FN] = lanes.map((_, i) => cx(i));
  const b = [];

  lanes.forEach((l, i) => {
    b.push(rect(X0 + LW * i, TOP + HEAD, LW, BOT - TOP - HEAD, 'lane'));
    b.push(rect(X0 + LW * i, TOP, LW, HEAD, 'lane-head'), T(cx(i), TOP + HEAD / 2, l, 'lane-head-text'));
  });

  const SW = 172, SH = 52;
  const step = (x, y, t) => b.push(rect(x - SW / 2, y - SH / 2, SW, SH, 'step'), T(x, y, t, 'step-text', 15));
  const status = (x, y, t) => b.push(rect(x - 75, y - 15, 150, 30, 'status'), T(x, y, t, 'status-text'));
  const audit = (x, y, t) => b.push(rect(x - 95, y - 24, 190, 48, 'audit'), T(x, y, t, 'audit-text', 14));
  const dec = (x, y, t) => b.push(poly([[x, y - 44], [x + 78, y], [x, y + 44], [x - 78, y]], 'decision'), T(x, y, t, 'decision-text', 13));
  const term = (x, y, t, tw = 190) => b.push(rect(x - tw / 2, y - 21, tw, 42, 'terminal', 21), T(x, y, t, 'terminal-text'));
  const fl = (pts, cls = 'flow', label, lx, ly) => { b.push(P(pts, cls)); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const join = (pts) => b.push(P(pts, 'flow', ' style="marker-end:none"'));
  const dot = (pts) => b.push(P(pts, 'audit-line'));

  // 1. booking
  term(PA, 190, 'Start', 120);
  step(PA, 270, 'Book Appointment\n(in-person / video)');
  fl([[PA, 211], [PA, 244]]);
  audit(SY, 270, 'Check slot, save Pending,\nnotify Staff and Admin');
  dot([[PA + SW / 2, 262], [SY - 95, 262]]);

  // 2. front desk
  status(FD, 345, 'PENDING');
  fl([[PA + SW / 2, 280], [FD - 30, 280], [FD - 30, 330]]);
  step(FD, 420, 'Review Booking');
  fl([[FD, 360], [FD, 394]]);
  audit(SY, 420, 'Log appointment.approve,\nnotify patient and doctor');
  dot([[FD + SW / 2, 420], [SY - 95, 420]]);
  dec(FD, 515, 'Approve?');
  fl([[FD, 446], [FD, 471]]);
  term(FN, 515, 'CANCELLED');
  fl([[FD + 78, 515], [FN - 95, 515]], 'alt', 'No — cancelled, slot freed', 960, 505);

  // 3. doctor
  status(DR, 600, 'APPROVED');
  fl([[FD, 559], [FD, 600], [DR - 75, 600]], 'flow', 'Yes', FD + 16, 578);
  step(DR, 680, 'Conduct Visit\n(in-person / WebRTC call)');
  fl([[DR, 615], [DR, 654]]);
  fl([[DR + SW / 2, 680], [FN, 680], [FN, 536]], 'alt', 'Video no-show (after 10 min)', 1150, 670);
  step(DR, 775, 'Record Diagnosis,\nPrescription, Tests');
  fl([[DR, 706], [DR, 749]]);
  audit(SY, 775, 'Notify patient (tests) and\nstaff (visit ready to bill)');
  dot([[DR + SW / 2, 775], [SY - 95, 775]]);
  status(DR, 850, 'COMPLETED');
  fl([[DR, 801], [DR, 835]]);
  dec(DR, 940, 'Tests\nsuggested?');
  fl([[DR, 865], [DR, 896]]);

  // 4. tests
  step(PA, 940, 'Accept / Reject\nSuggested Tests');
  fl([[DR - 78, 940], [PA + SW / 2, 940]], 'flow', 'Yes', 470, 930);
  dec(PA, 1035, 'Accepted?');
  fl([[PA, 966], [PA, 991]]);
  step(LB, 1035, 'Run Test,\nRecord Result');
  fl([[PA + 78, 1035], [LB - SW / 2, 1035]], 'flow', 'Yes', 300, 1025);
  // to billing
  step(BL, 1125, 'Generate Invoice\n(40% follow-up discount)');
  fl([[DR + 78, 940], [BL, 940], [BL, 1099]], 'flow', 'No', 760, 930);
  join([[LB + SW / 2, 1035], [BL, 1035]]);
  fl([[PA, 1079], [PA, 1112], [BL - SW / 2, 1112]], 'alt', 'No — rejected tests are not billed', 600, 1102);
  audit(SY, 1125, 'Email bill,\nnotify patient');
  dot([[BL + SW / 2, 1125], [SY - 95, 1125]]);
  status(BL, 1200, 'UNPAID');
  fl([[BL, 1151], [BL, 1185]]);

  // 5. payment
  step(PA, 1280, 'Pay Invoice (Card /\nbKash / Nagad / Rocket)');
  fl([[BL, 1215], [BL, 1280], [PA + SW / 2, 1280]]);
  dec(PA, 1380, 'Details\nvalid?');
  fl([[PA, 1306], [PA, 1336]]);
  fl([[PA - 78, 1380], [X0 + 14, 1380], [X0 + 14, 1280], [PA - SW / 2, 1280]], 'alt');
  b.push(T(X0 + 34, 1368, 'No', 'lbl'));
  term(FN, 1380, 'PAID — VISIT CLOSED', 200);
  fl([[PA + 78, 1380], [FN - 100, 1380]], 'flow', 'Yes — Unpaid → Paid (atomic, pay once)', 700, 1370);
  audit(SY, 1460, 'Email receipt, notify staff,\nlog payment.receive');
  dot([[SY, 1380], [SY, 1436]]);

  return { name: 'mindcare_swimlane', w, h, svg: doc({ w, h, title: 'MindCare Swimlane Diagram', kind: 'swim', body: b }) };
}
