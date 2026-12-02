import { doc, line, poly, T, P, action, decision, terminal, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1360, h = 1640;
  const ST = 230, SY = 650, PA = 1090;
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const alt = (pts, label, lx, ly) => { b.push(P(pts, 'alt')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const plain = (pts) => b.push(P(pts, 'flow', ' style="marker-end:none"'));
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));

  [['Billing Staff', ST], ['System', SY], ['Patient', PA]].forEach(([t, x]) => b.push(T(x, 100, t, 'part-text')));
  [440, 860].forEach((x) => b.push(line(x, 115, x, h - 30, 'part-line')));

  // staff picks a visit
  b.push(startNode(ST, 145));
  b.push(action(ST, 210, 200, 48, 'Open Unbilled Visits'));
  fl([[ST, 156], [ST, 186]]);
  b.push(action(ST, 300, 200, 48, 'Select Completed Visit'));
  fl([[ST, 234], [ST, 276]]);

  // system builds the bill
  b.push(action(SY, 300, 230, 52, 'Add Consultation Fee +\nAccepted / Completed Tests'));
  fl([[ST + 100, 300], [SY - 115, 300]]);
  b.push(decision(SY, 410, 190, 86, 'Completed visit with\nsame doctor ≤ 2 months?'));
  fl([[SY, 326], [SY, 367]]);
  b.push(action(SY, 515, 200, 48, 'Apply 40% Follow-up\nDiscount'));
  fl([[SY, 453], [SY, 491]], 'Yes', SY + 18, 474);
  b.push(poly([[SY, 580], [SY + 20, 600], [SY, 620], [SY - 20, 600]], 'decision'));
  fl([[SY, 539], [SY, 580]]);
  fl([[SY + 95, 410], [815, 410], [815, 600], [SY + 20, 600]], 'No', 790, 400);
  b.push(action(SY, 690, 230, 52, 'Create Invoice (Unpaid),\nMark Visit Billed'));
  fl([[SY, 620], [SY, 664]]);
  st(SY + 150, 732, 'audit: invoice.generate');
  b.push(action(SY, 780, 200, 48, 'Notify Patient,\nEmail Bill'));
  fl([[SY, 716], [SY, 756]]);

  // patient pays
  b.push(action(PA, 780, 190, 48, 'Open Invoice'));
  fl([[SY + 100, 780], [PA - 95, 780]]);
  b.push(action(PA, 870, 230, 52, 'Choose Method\n(Card / bKash / Nagad / Rocket)'));
  fl([[PA, 804], [PA, 844]]);
  b.push(decision(PA, 970, 140, 72, 'Card?'));
  fl([[PA, 896], [PA, 934]]);
  b.push(action(980, 1060, 190, 52, 'Enter Card No., Name,\nExpiry, CVV'));
  fl([[PA - 70, 970], [980, 970], [980, 1034]], 'Yes', 1000, 960);
  b.push(action(1200, 1060, 190, 52, 'Enter 11-digit Wallet\nNumber and PIN'));
  fl([[PA + 70, 970], [1200, 970], [1200, 1034]], 'No', 1180, 960);
  plain([[980, 1086], [980, 1110]]);
  plain([[1200, 1086], [1200, 1110]]);
  plain([[SY, 1110], [1200, 1110]]);

  b.push(decision(SY, 1175, 160, 80, 'Details\nvalid?'));
  fl([[SY, 1110], [SY, 1135]]);
  alt([[SY + 80, 1175], [1325, 1175], [1325, 870], [PA + 115, 870]], 'No — show validation error', 1000, 1165);
  b.push(decision(SY, 1295, 170, 80, 'Invoice still\nUnpaid?'));
  fl([[SY, 1215], [SY, 1255]], 'Yes', SY + 18, 1236);
  st(SY + 160, 1300, 'atomic findOneAndUpdate');
  b.push(terminal(ST, 1295, 170, 42, 'ALREADY PAID'));
  fl([[SY - 85, 1295], [ST + 85, 1295]], 'No', 470, 1285);
  b.push(action(SY, 1400, 240, 52, 'Mark Paid, Save Payment\n(masked ref, transaction id)'));
  fl([[SY, 1335], [SY, 1374]], 'Yes', SY + 18, 1356);
  b.push(action(SY, 1495, 240, 52, 'Email Receipt, Notify Staff,\nLog payment.receive'));
  fl([[SY, 1426], [SY, 1469]]);
  b.push(action(PA, 1495, 200, 48, 'View / Print Receipt'));
  fl([[SY + 120, 1495], [PA - 100, 1495]]);
  b.push(endNode(PA, 1575));
  fl([[PA, 1519], [PA, 1562]]);

  return { name: 'activity_diagram_billing_payment', w, h, svg: doc({ w, h, title: 'Activity Diagram — Billing and Payment', kind: 'activity', body: b }) };
}
