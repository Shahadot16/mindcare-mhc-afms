import { doc, rect, poly, ellipse, line, T, esc } from '../lib.mjs';

const EW = 170, EH = 54;      // entity box
const RW = 140, RH = 66;      // relationship diamond
const AX = 62, AY = 21;       // attribute ellipse radii

export default function () {
  const w = 3330, h = 2280;
  const links = [], shapes = [], cards = [];
  const E = {};

  const ent = (key, x, y, label = key) => { E[key] = [x, y]; shapes.push(rect(x - EW / 2, y - EH / 2, EW, EH, 'ent'), T(x, y, label, 'ent-text', 16)); };
  const att = (key, dx, dy, name, pk = false) => {
    const [ex, ey] = E[key];
    const x = ex + dx, y = ey + dy;
    links.push(line(ex, ey, x, y, 'link'));
    shapes.push(ellipse(x, y, AX, AY, 'att'), T(x, y, name, 'att-text'));
    if (pk) { const tw = name.length * 5.6; shapes.push(line(x - tw / 2, y + 8, x + tw / 2, y + 8, 'pk-line')); }
  };
  // point on entity boundary from centre toward (tx,ty), pushed out a little for the cardinality label
  const cardAt = (key, tx, ty, text, push = 22, side = 14) => {
    const [ex, ey] = E[key];
    const dx = tx - ex, dy = ty - ey;
    const t = Math.min((EW / 2) / Math.abs(dx || 1e-9), (EH / 2) / Math.abs(dy || 1e-9));
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const bx = ex + dx * t + ux * push, by = ey + dy * t + uy * push;
    cards.push(T(bx - uy * side, by + ux * side + 4, text, 'card'));
  };
  // relationship: diamond at (x,y) joining entity a and entity b, with optional bends
  const rel = (label, x, y, a, ca, b, cb) => {
    for (const [k, c] of [[a, ca], [b, cb]]) {
      const [ex, ey] = E[k];
      links.push(line(ex, ey, x, y, 'link'));
      cardAt(k, x, y, c, k === 'users' ? 78 : 30);
    }
    shapes.push(poly([[x, y - RH / 2], [x + RW / 2, y], [x, y + RH / 2], [x - RW / 2, y]], 'rel'), T(x, y, label, 'rel-text', 14));
  };

  // ---------------------------------------------------------------- entities
  ent('users', 1650, 330);
  ent('expenses', 420, 330);
  ent('payroll_runs', 2880, 330);
  ent('mood_entries', 210, 960);
  ent('assessments', 625, 960);
  ent('doctor_leaves', 1040, 960);
  ent('appointments', 1650, 1000);
  ent('messages', 2290, 960);
  ent('notifications', 2705, 960);
  ent('audit_logs', 3120, 960);
  ent('medical_tests', 1080, 1580);
  ent('appointment_tests', 1650, 1580, 'appointment_\ntests');
  ent('invoices', 2280, 1580);
  ent('payments', 2280, 2030);

  // ---------------------------------------------------------------- relationships
  rel('Records', 1030, 330, 'users', '1', 'expenses', '1..*');
  rel('Paid In', 2270, 330, 'users', '1..*', 'payroll_runs', '1..*');
  rel('Logs', 720, 660, 'users', '1', 'mood_entries', '1..*');
  rel('Submits', 980, 700, 'users', '1', 'assessments', '1..*');
  rel('Takes', 1240, 700, 'users', '1', 'doctor_leaves', '1..*');
  rel('Books', 1510, 690, 'users', '1', 'appointments', '1..*');
  rel('Attends', 1790, 690, 'users', '1', 'appointments', '1..*');
  rel('Sends', 2080, 700, 'users', '1', 'messages', '1..*');
  rel('Receives', 2380, 690, 'users', '1', 'notifications', '1..*');
  rel('Performs', 2680, 660, 'users', '1', 'audit_logs', '1..*');
  rel('Includes', 1650, 1300, 'appointments', '1', 'appointment_tests', '1..*');
  rel('Ordered\nAs', 1365, 1580, 'medical_tests', '1', 'appointment_tests', '1..*');
  rel('Billed\nIn', 2000, 1300, 'appointments', '1', 'invoices', '1');
  rel('Settled\nBy', 2280, 1805, 'invoices', '1', 'payments', '1..*');

  // ---------------------------------------------------------------- attributes
  // users (arc above)
  [['user_id', -330, -40, true], ['full_name', -250, -130], ['email', -120, -190], ['password', 0, -215],
    ['role', 120, -190], ['specialization', 250, -130], ['consultation_fee', 345, -40], ['salary', -400, 62]]
    .forEach(([n, dx, dy, pk]) => att('users', dx, dy, n, pk));
  // expenses / payroll_runs
  [['expense_id', -220, -90, true], ['title', -70, -150], ['category', 90, -150], ['amount', -220, 90], ['date', -60, 140]]
    .forEach(([n, dx, dy, pk]) => att('expenses', dx, dy, n, pk));
  [['payroll_id', 220, -90, true], ['month', 70, -150], ['total', -90, -150], ['status', 220, 90], ['paid_at', 60, 140]]
    .forEach(([n, dx, dy, pk]) => att('payroll_runs', dx, dy, n, pk));
  // row-2 fans below
  const fan = (key, names) => {
    const pos = [[-118, 82], [-68, 142], [0, 170], [68, 142], [118, 82]];
    const off = names.length === 4 ? [0, 1, 3, 4] : [0, 1, 2, 3, 4];
    names.forEach((n, i) => att(key, pos[off[i]][0], pos[off[i]][1], n.replace('*', ''), n.startsWith('*')));
  };
  fan('mood_entries', ['*mood_id', 'date', 'mood', 'sleep_hours', 'anxiety']);
  fan('assessments', ['*assessment_id', 'type', 'score', 'severity', 'risk_flag']);
  fan('doctor_leaves', ['*leave_id', 'date', 'reason']);
  fan('messages', ['*message_id', 'text', 'read']);
  fan('notifications', ['*notification_id', 'type', 'title', 'priority', 'read']);
  fan('audit_logs', ['*audit_id', 'action', 'entity', 'ip', 'created_at']);
  // appointments
  [['appointment_id', -240, -50, true], ['date', -250, 30], ['start_time', -215, 105], ['status', 240, -50],
    ['mode', 250, 30], ['diagnosis', 215, 105], ['prescription', -110, 150], ['consultation_fee', 120, 160]]
    .forEach(([n, dx, dy, pk]) => att('appointments', dx, dy, n, pk));
  // lower cluster
  fan('medical_tests', ['*test_id', 'test_name', 'price', 'is_active']);
  fan('appointment_tests', ['*item_id', 'status', 'result', 'completed_at']);
  [['invoice_id', 230, -70, true], ['invoice_no', 260, 10], ['amount', 230, 90], ['discount', -230, 70], ['status', -230, 150], ['due_date', 150, 160]]
    .forEach(([n, dx, dy, pk]) => att('invoices', dx, dy, n, pk));
  [['payment_id', -230, -20, true], ['method', -200, 80], ['amount', 0, 120], ['transaction_id', 220, 80], ['status', 230, -20]]
    .forEach(([n, dx, dy, pk]) => att('payments', dx, dy, n, pk));

  const body = [...links, ...shapes, ...cards];
  return {
    name: 'mindcare_erd_chen', w, h,
    svg: doc({ w, h, title: 'MindCare Entity Relationship Diagram', kind: 'erd', body, titleSize: 26 }),
  };
}
