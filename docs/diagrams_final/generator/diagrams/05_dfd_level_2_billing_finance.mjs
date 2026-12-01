import { doc, entity, process, store, flow, towards, mid } from '../lib.mjs';

export default function () {
  const w = 1900, h = 1010;
  const L = 480, R = 1420, r = 80;
  const Y = [0, 190, 410, 630, 850];
  const b = [];
  const lf = (a, c, label, dx = 0, dy = -14) => { const m = mid(a, c, dx, dy); return flow([a, c], label, m[0], m[1]); };
  const tL = (n, x, y) => towards(L, Y[n], r, x, y);
  const tR = (n, x, y) => towards(R, Y[n], r, x, y);

  // billing chain (5.x)
  b.push(process(L, Y[1], r, '5.1', 'Build Bill', 'fee + tests − 40% follow-up'));
  b.push(process(L, Y[2], r, '5.2', 'Generate\nInvoice', 'Unpaid'));
  b.push(process(L, Y[3], r, '5.3', 'Validate\nPayment Details', 'card / bKash / Nagad / Rocket'));
  b.push(process(L, Y[4], r, '5.4', 'Pay Once\nand Record', 'Unpaid → Paid'));
  for (let n = 1; n < 4; n++) b.push(flow([[L, Y[n] + r], [L, Y[n + 1] - r]]));

  // finance chain (6.x)
  b.push(process(R, Y[1], r, '6.1', 'Record\nExpenses', 'by category'));
  b.push(process(R, Y[2], r, '6.2', 'Generate\nPayroll Run', 'salary + commission'));
  b.push(process(R, Y[3], r, '6.3', 'Pay Payroll', 'Draft → Paid (locked)'));
  b.push(process(R, Y[4], r, '6.4', 'Build Finance\nReports', 'revenue, P&L, operations'));
  b.push(flow([[R, Y[2] + r], [R, Y[3] - r]]));

  // entities (left)
  const EL = (y, label) => entity(50, y - 35, 210, 70, label);
  b.push(EL(Y[1], 'Billing Staff'));
  b.push(lf([260, Y[1]], [L - r, Y[1]], 'Select completed,\nunbilled visit', 0, -22));
  const pY = (Y[2] + Y[3]) / 2;
  b.push(EL(pY, 'Patient'));
  b.push(lf(tL(2, 260, pY - 18), [260, pY - 18], 'Invoice notice\n(bell + email)', -10, -28));
  b.push(lf([260, pY + 18], tL(3, 260, pY + 18), 'Method, card or\nwallet details', -10, 30));
  b.push(EL(Y[4], 'Email Service'));
  b.push(lf([L - r, Y[4]], [260, Y[4]], 'Bill and receipt emails'));

  // entities (right)
  const ER = (y, label) => entity(1640, y - 35, 210, 70, label);
  const aY = (Y[1] + Y[2]) / 2;
  b.push(ER(aY, 'Admin'));
  b.push(lf([1640, aY - 18], tR(1, 1640, aY - 18), 'Title, category,\namount, date', 10, -26));
  b.push(lf([1640, aY + 18], tR(2, 1640, aY + 18), 'Month (YYYY-MM)', 10, 18));
  b.push(ER(Y[3], 'Doctors and Staff'));
  b.push(lf([R + r, Y[3]], [1640, Y[3]], 'Salary paid notice'));
  b.push(ER(Y[4], 'Admin'));
  b.push(lf([1640, Y[4] - 18], tR(3, 1640, Y[4] - 18), 'Mark run as paid', 20, -10));
  b.push(lf(tR(4, 1640, Y[4] + 18), [1640, Y[4] + 18], 'Reports, CSV export', 0, 16));

  // stores (middle)
  const SX = 770, SW = 380, SH = 54;
  const S = (y, id, name, sub) => store(SX, y - SH / 2, SW, SH, id, name, sub);
  const SR = SX + SW;
  b.push(S(150, 'D2', 'Appointment DB', 'completed visits, accepted tests'));
  b.push(S(280, 'D6', 'Finance DB', 'expenses, payroll_runs'));
  b.push(S(410, 'D1', 'User Database', 'salary, commission rate'));
  b.push(S(545, 'D5', 'Billing DB', 'invoices, payments'));
  b.push(S(700, 'D6', 'Finance DB', 'payroll_runs'));
  b.push(S(850, 'D8', 'Audit Logs', 'payment.receive'));

  b.push(lf([SX, 150], tL(1, SX, 150), 'Visit, tests, previous visit', 20, -12));
  b.push(lf(tL(2, SX, 530), [SX, 530], 'Save invoice', 0, -14));
  b.push(lf(tL(4, SX, 560), [SX, 560], 'Mark paid, save payment\n(masked ref, txn id)', 30, 6));
  b.push(lf(tL(4, SX, 850), [SX, 850], 'Log payment'));
  b.push(lf(tR(1, SR, 268), [SR, 268], 'Save expense', 0, -12));
  b.push(lf(tR(2, SR, 292), [SR, 292], 'Save draft run', 10, 18));
  b.push(lf([SR, 410], tR(2, SR, 410), 'Salary, commission', 10, -6));
  b.push(lf([SR, 545], tR(2, SR, 545), 'Paid consultation revenue', 25, 2));
  b.push(flow([tR(3, SR, 690), [SR, 690]], 'Mark paid, lock run', 1300, 642));
  b.push(flow([[SR, 712], tR(4, SR, 712)], 'Expenses, payroll', 1225, 782));
  b.push(flow([[SR, 560], tR(4, SR, 560)], 'Paid revenue', 1215, 602));

  return {
    name: 'dfd_level_2_billing_finance', w, h,
    svg: doc({ w, h, title: 'DFD Level 2 — Billing, Payment and Finance (Processes 5.0 and 6.0)', kind: 'dfd', body: b }),
  };
}
