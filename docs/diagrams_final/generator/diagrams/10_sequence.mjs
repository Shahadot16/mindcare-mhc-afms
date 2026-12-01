import { doc, rect, line, T, P, actor } from '../lib.mjs';

export default function () {
  const L = { user: 110, client: 320, auth: 530, appt: 740, bill: 950, notif: 1160, mail: 1370, audit: 1580, db: 1790 };
  const names = {
    client: 'React Client', auth: 'JWT Middleware /\nAuth Controller', appt: 'Appointment\nController',
    bill: 'Billing\nController', notif: 'Notification Service\n(Socket.io)', mail: 'Mail Service\n(Nodemailer)',
    audit: 'Audit Service', db: 'MongoDB',
  };
  const steps = [
    ['phase', 'Phase 1 — Authentication and session'],
    ['user', 'client', 'Enter email and password'],
    ['client', 'auth', 'POST /api/auth/login (rate limited)'],
    ['auth', 'db', 'findOne user by email'],
    ['db', 'auth', 'User record + bcrypt hash', 'ret'],
    ['auth', 'client', 'Signed JWT and role', 'ret'],
    ['phase', 'Phase 2 — Patient books a slot'],
    ['user', 'client', 'Choose doctor, date, slot, mode'],
    ['client', 'auth', 'POST /api/appointments (Bearer token)'],
    ['auth', 'appt', "protect + authorize('Patient') → bookAppointment()"],
    ['appt', 'db', 'Check schedule, leave day and overlapping slots'],
    ['appt', 'db', 'INSERT appointment, status = Pending (unique slot index)'],
    ['appt', 'notif', 'notifyRoles(Staff, Admin)'],
    ['notif', 'db', 'INSERT notification, emit to user room'],
    ['appt', 'client', '201 Created — booking pending', 'ret'],
    ['phase', 'Phase 3 — Front desk approval'],
    ['client', 'appt', 'PATCH /api/appointments/{id}/approve (Staff)'],
    ['appt', 'db', 'UPDATE status = Approved'],
    ['appt', 'notif', 'notifyUsers(patient, doctor)'],
    ['appt', 'audit', "audit('appointment.approve')"],
    ['audit', 'db', 'INSERT audit_logs'],
    ['phase', 'Phase 4 — Consultation and lab tests'],
    ['client', 'appt', 'PATCH /{id}/diagnosis (Doctor)'],
    ['appt', 'db', 'UPDATE diagnosis, prescription, tests[], status = Completed'],
    ['appt', 'notif', 'Notify patient (tests suggested) and staff (ready to bill)'],
    ['client', 'appt', 'PATCH /{id}/tests/{testId} (Patient accepts)'],
    ['appt', 'db', 'UPDATE test status = Accepted'],
    ['client', 'appt', 'PATCH /{id}/tests/{testId}/complete (Lab staff)'],
    ['appt', 'db', 'UPDATE test status = Completed, result'],
    ['phase', 'Phase 5 — Billing and payment'],
    ['client', 'bill', 'POST /api/billing/invoices (Staff)'],
    ['bill', 'db', 'Find completed visit with same doctor ≤ 2 months → 40% discount'],
    ['bill', 'db', 'INSERT invoice (Unpaid), isInvoiceGenerated = true'],
    ['bill', 'mail', 'sendMail(bill)'],
    ['client', 'bill', 'POST /api/billing/pay (Patient: method + details)'],
    ['bill', 'db', 'findOneAndUpdate Unpaid → Paid (atomic, pay once)'],
    ['bill', 'db', 'INSERT payment (masked ref, transaction id)'],
    ['bill', 'notif', 'notifyRoles(Admin, Staff)'],
    ['bill', 'mail', 'sendMail(receipt)'],
    ['bill', 'audit', "audit('payment.receive')"],
    ['bill', 'client', 'Payment + paid invoice (printable receipt)', 'ret'],
  ];

  let y = 215;
  const msgs = [];
  for (const s of steps) {
    if (s[0] === 'phase') {
      y += 14;
      msgs.push(line(70, y, 1880, y, 'band'), `  <text class="band-text" x="70" y="${y - 6}">${s[1]}</text>`);
      y += 30;
      continue;
    }
    const [a, b, label, kind] = s;
    msgs.push(P([[L[a], y], [L[b], y]], kind === 'ret' ? 'ret' : 'call'));
    msgs.push(T((L[a] + L[b]) / 2, y - 7, label, 'msg'));
    y += 36;
  }
  const h = y + 50, w = 1920;
  const body = [];
  body.push(actor(L.user, 80, 'Clinic User\n(Patient / Staff / Doctor)'));
  for (const k of Object.keys(names)) {
    body.push(rect(L[k] - 88, 100, 176, 54, 'obj'), T(L[k], 127, names[k], 'obj-text', 15));
  }
  for (const k of Object.keys(L)) body.push(line(L[k], k === 'user' ? 196 : 154, L[k], h - 30, 'life'));
  body.push(...msgs);

  return { name: 'mindcare_sequence', w, h, svg: doc({ w, h, title: 'Sequence Diagram — Appointment to Payment Lifecycle', kind: 'seq', body }) };
}
