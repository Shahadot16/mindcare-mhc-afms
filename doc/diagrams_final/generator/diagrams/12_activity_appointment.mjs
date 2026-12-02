import { doc, line, poly, T, P, action, decision, terminal, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1420, h = 1530;
  const X = { pa: 220, fd: 560, dr: 900, lb: 1230 };
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const alt = (pts, label, lx, ly) => { b.push(P(pts, 'alt')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));

  // partitions
  [['Patient', X.pa], ['Front Desk Staff', X.fd], ['Doctor', X.dr], ['Lab Staff', X.lb]].forEach(([t, x]) => b.push(T(x, 100, t, 'part-text')));
  [390, 730, 1070].forEach((x) => b.push(line(x, 115, x, h - 30, 'part-line')));

  // ---- booking (patient)
  b.push(startNode(X.pa, 150));
  b.push(action(X.pa, 215, 180, 48, 'Choose Doctor,\nDate and Time Slot'));
  fl([[X.pa, 161], [X.pa, 191]]);
  b.push(action(X.pa, 300, 190, 48, 'Select Visit Mode\n(In-person / Video)'));
  fl([[X.pa, 239], [X.pa, 276]]);
  b.push(decision(X.pa, 400, 150, 76, 'Slot valid?'));
  fl([[X.pa, 324], [X.pa, 362]]);
  st(X.pa + 2, 452, 'working day, not on leave, within hours,');
  st(X.pa + 2, 466, 'not in the past, no overlap');
  b.push(action(X.pa, 525, 170, 48, 'Show Error, Pick\nAnother Slot', 'action-grey'));
  fl([[X.pa, 438], [X.pa, 501]], 'No', X.pa + 18, 488);
  alt([[X.pa - 85, 525], [60, 525], [60, 215], [X.pa - 90, 215]], 'Retry', 60, 370);

  // ---- front desk
  b.push(action(X.fd, 400, 180, 48, 'Review Pending\nBooking'));
  fl([[X.pa + 75, 400], [X.fd - 90, 400]], 'Yes', 330, 390);
  st(330, 418, 'PENDING');
  b.push(decision(X.fd, 495, 150, 76, 'Approve?'));
  fl([[X.fd, 424], [X.fd, 457]]);
  b.push(terminal(X.fd, 590, 170, 42, 'CANCELLED'));
  fl([[X.fd, 533], [X.fd, 569]], 'No', X.fd + 16, 553);
  st(X.fd, 625, 'slot freed, patient notified');

  // ---- doctor: visit mode
  b.push(decision(X.dr, 680, 150, 76, 'Video visit?'));
  fl([[X.fd + 75, 495], [X.dr, 495], [X.dr, 642]], 'Yes', 680, 485);
  st(X.dr + 48, 560, 'APPROVED');
  b.push(action(X.pa, 680, 190, 48, 'Enter Waiting Room\n(opens 10 min early)'));
  fl([[X.dr - 75, 680], [X.pa + 95, 680]], 'Yes', 700, 670);
  b.push(decision(X.dr, 800, 150, 76, 'Patient joined\nwithin 10 min?'));
  fl([[X.pa, 704], [X.pa, 800], [X.dr - 75, 800]]);
  b.push(terminal(X.lb, 800, 200, 42, 'CANCELLED (NO-SHOW)'));
  fl([[X.dr + 75, 800], [X.lb - 100, 800]], 'No — mark no-show', 1050, 790);
  b.push(action(X.dr, 900, 190, 48, 'Admit Patient,\nWebRTC Video Call'));
  fl([[X.dr, 838], [X.dr, 876]], 'Yes', X.dr + 18, 860);
  // merge
  b.push(poly([[X.dr, 975], [X.dr + 20, 995], [X.dr, 1015], [X.dr - 20, 995]], 'decision'));
  fl([[X.dr, 924], [X.dr, 975]]);
  fl([[X.dr + 75, 680], [1385, 680], [1385, 995], [X.dr + 20, 995]], 'No — in-person visit', 1180, 670);

  b.push(action(X.dr, 1085, 200, 48, 'Record Diagnosis, Prescription\nand Follow-up Date'));
  fl([[X.dr, 1015], [X.dr, 1061]]);
  st(X.dr + 60, 1125, 'COMPLETED');
  b.push(decision(X.dr, 1190, 150, 76, 'Tests\nsuggested?'));
  fl([[X.dr, 1109], [X.dr, 1152]]);

  // ---- tests
  b.push(action(X.pa, 1190, 180, 48, 'Accept or Reject\nEach Test'));
  fl([[X.dr - 75, 1190], [X.pa + 90, 1190]], 'Yes', 700, 1180);
  st(560, 1208, 'SUGGESTED');
  b.push(decision(X.pa, 1290, 150, 76, 'Accepted?'));
  fl([[X.pa, 1214], [X.pa, 1252]]);
  b.push(action(X.lb, 1290, 180, 48, 'Run Test,\nRecord Result'));
  fl([[X.pa + 75, 1290], [X.lb - 90, 1290]], 'Yes', 330, 1280);
  st(700, 1308, 'ACCEPTED');

  b.push(terminal(X.dr, 1410, 220, 42, 'COMPLETED — READY TO BILL'));
  fl([[X.dr, 1228], [X.dr, 1389]], 'No', X.dr + 16, 1250);
  fl([[X.lb, 1314], [X.lb, 1410], [X.dr + 110, 1410]]);
  st(X.lb + 58, 1360, 'test COMPLETED');
  alt([[X.pa, 1328], [X.pa, 1410], [X.dr - 110, 1410]], 'No — test dropped (not billed)', 450, 1400);
  b.push(endNode(X.dr, 1470));
  fl([[X.dr, 1431], [X.dr, 1457]]);

  return { name: 'activity_diagram_appointment_workflow', w, h, svg: doc({ w, h, title: 'Activity Diagram — Appointment and Consultation Workflow', kind: 'activity', body: b }) };
}
