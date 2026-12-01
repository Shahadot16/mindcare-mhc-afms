import { doc, entity, process, store, flow, towards, mid } from '../lib.mjs';

export default function () {
  const w = 1640, h = 1180;
  const cx = 600, r = 84;
  const Y = { 1: 190, 2: 400, 3: 610, 4: 820, 5: 1030 };
  const b = [];
  const lf = (a, c, label, dx = 0, dy = -14) => { const m = mid(a, c, dx, dy); return flow([a, c], label, m[0], m[1]); };
  const toP = (n, tx, ty) => towards(cx, Y[n], r, tx, ty);

  b.push(process(cx, Y[1], r, '2.1', 'Manage Users', 'create / edit / deactivate'));
  b.push(process(cx, Y[2], r, '2.2', 'Set Doctor\nSchedule', 'days, hours, video hours'));
  b.push(process(cx, Y[3], r, '2.3', 'Manage Doctor\nLeave', 'cancels that day’s visits'));
  b.push(process(cx, Y[4], r, '2.4', 'Manage Medical\nTest Catalogue', 'name, price, active'));
  b.push(process(cx, Y[5], r, '2.5', 'View Audit Log', 'filter by action / user'));

  // entities
  const E = (y, label) => entity(70, y - 35, 230, 70, label);
  const aY = (Y[1] + Y[2]) / 2;
  b.push(E(aY, 'Admin'));
  b.push(lf([300, aY - 20], toP(1, 300, aY - 20), 'Name, email, role,\nsalary, commission', -20, -28));
  b.push(lf([300, aY + 20], toP(2, 300, aY + 20), 'Working days, in-person\nand video hours', -20, 32));
  b.push(E(Y[3], 'Doctor / Admin'));
  b.push(lf([300, Y[3]], [cx - r, Y[3]], 'Leave date, reason'));
  b.push(E(Y[4], 'Admin / Staff'));
  b.push(lf([300, Y[4]], [cx - r, Y[4]], 'Test name, price, status'));
  b.push(E(Y[5], 'Admin'));
  b.push(lf([300, Y[5] - 15], [cx - r + 1, Y[5] - 15], 'Search filters'));
  b.push(lf([cx - r + 1, Y[5] + 15], [300, Y[5] + 15], 'Activity history', 0, 30));

  // stores
  const SX = 1040, SW = 420, SH = 56;
  const S = (y, id, name, sub) => store(SX, y - SH / 2, SW, SH, id, name, sub);
  b.push(S(aY, 'D1', 'User Database', 'users, roles, schedule, salary'));
  b.push(S(470, 'D2', 'Appointment DB', 'bookings on the leave date'));
  b.push(S(Y[3], 'D7', 'Communication DB', 'notifications to affected patients'));
  b.push(S(750, 'D3', 'Clinic Configuration', 'doctor_leaves, medical_tests'));
  b.push(S(Y[5], 'D8', 'Audit Logs', 'actor, action, entity, ip, created_at'));

  b.push(lf(toP(1, SX, aY - 15), [SX, aY - 15], 'Write user record', 20, -8));
  b.push(lf(toP(2, SX, aY + 15), [SX, aY + 15], 'Save schedule', 20, 18));
  b.push(lf(toP(3, SX, 470), [SX, 470], 'Cancel bookings, free slots', 30, -10));
  b.push(lf([cx + r, Y[3]], [SX, Y[3]], 'High-priority cancellation notice'));
  b.push(lf(toP(3, SX, 740), [SX, 740], 'Save leave day', 10, -12));
  b.push(lf(toP(4, SX, 760), [SX, 760], 'Save test', 10, 18));
  b.push(lf([SX, Y[5]], [cx + r, Y[5]], 'Latest audit entries'));

  return {
    name: 'dfd_level_2_admin', w, h,
    svg: doc({ w, h, title: 'DFD Level 2 — Administration and Master Data (Process 2.0)', kind: 'dfd', body: b }),
  };
}
