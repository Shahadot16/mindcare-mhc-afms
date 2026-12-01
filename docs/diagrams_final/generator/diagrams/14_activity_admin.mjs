import { doc, poly, T, P, action, decision, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1420, h = 1130;
  const C = 710;
  const xs = [160, 380, 600, 820, 1040, 1260];
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const plain = (pts) => b.push(P(pts, 'flow', ' style="marker-end:none"'));
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));
  const BW = 196, BH = 54;

  b.push(startNode(C, 115));
  b.push(action(C, 180, 220, 50, 'Access Admin Panel'));
  fl([[C, 126], [C, 155]]);
  st(C + 200, 184, 'protect + authorize(Admin)');
  b.push(decision(C, 280, 170, 80, 'Select module'));
  fl([[C, 205], [C, 240]]);
  plain([[C, 320], [C, 360]]);
  plain([[xs[0], 360], [xs[5], 360]]);

  const cols = [
    ['User Management', ['Create / Edit User,\nAssign Role', 'Set Salary and\nCommission Rate', 'Deactivate or\nReactivate Account']],
    ['Doctor Schedule', ['Pick Doctor', 'Set Working Days\nand Hours', 'Set Separate\nVideo Hours']],
    ['Doctor Leave', ['Add Leave Day', 'Cancel That Day’s\nBookings, Free Slots', 'Notify Affected\nPatients (high)']],
    ['Test Catalogue', ['Add / Edit Test,\nSet Price', 'Activate or\nDeactivate Test']],
    ['Expenses', ['Record Expense\n(title, category, amount)', 'Edit or Delete\nExpense']],
    ['Payroll', ['Preview Month\n(salary + commission)', 'Generate Draft Run', 'Pay and Lock Run,\nNotify Employees']],
  ];
  const Y = [450, 545, 640];
  cols.forEach(([head, steps], i) => {
    const x = xs[i];
    b.push(T(x + head.length * 2.7 + 8, 392, head, 'st'));
    fl([[x, 360], [x, Y[0] - BH / 2]]);
    steps.forEach((s, k) => {
      b.push(action(x, Y[k], BW, BH, s));
      if (k) fl([[x, Y[k - 1] + BH / 2], [x, Y[k] - BH / 2]]);
    });
    plain([[x, Y[steps.length - 1] + BH / 2], [x, 720]]);
  });
  st(xs[3] + 46, 600, 'Admin or Staff');
  st(xs[5] + 60, 690, 'paid runs are locked');
  plain([[xs[0], 720], [xs[5], 720]]);

  b.push(poly([[C, 745], [C + 20, 765], [C, 785], [C - 20, 765]], 'decision'));
  fl([[C, 720], [C, 745]]);
  b.push(action(C, 850, 240, 50, 'Write Audit Log\n(actor, action, entity, ip)'));
  fl([[C, 785], [C, 825]]);
  b.push(action(C, 940, 240, 50, 'Persist to MongoDB'));
  fl([[C, 875], [C, 915]]);
  b.push(action(C, 1030, 240, 50, 'Refresh Dashboards\nand Finance Reports'));
  fl([[C, 965], [C, 1005]]);
  b.push(endNode(C, 1090));
  fl([[C, 1055], [C, 1077]]);

  return { name: 'activity_diagram_system_admin', w, h, svg: doc({ w, h, title: 'Activity Diagram — System Administration', kind: 'activity', body: b }) };
}
