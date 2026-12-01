import { doc, rect, line, T, P, esc } from '../lib.mjs';

const W = 300;
function box(x, y, name, { stereo, attrs = [], meths = [], values } = {}) {
  const hh = stereo ? 42 : 30;
  const rows = values || attrs;
  const aH = rows.length * 18 + 12;
  const mH = meths.length ? meths.length * 18 + 12 : 0;
  const h = hh + aH + mH;
  const out = [rect(x, y, W, h, 'cls'), rect(x, y, W, hh, 'cls-hdr')];
  if (stereo) out.push(T(x + W / 2, y + 15, `«${stereo}»`, 'stereo'));
  out.push(`  <text class="cls-name" x="${x + W / 2}" y="${y + (stereo ? 34 : 20)}">${esc(name)}</text>`);
  rows.forEach((a, i) => out.push(`  <text class="attr" x="${x + 12}" y="${y + hh + 18 + i * 18}">${esc(values ? a : `+ ${a}`)}</text>`));
  if (meths.length) {
    const sy = y + hh + aH;
    out.push(line(x, sy, x + W, sy, 'sep'));
    meths.forEach((m, i) => out.push(`  <text class="meth" x="${x + 12}" y="${sy + 18 + i * 18}">${esc(`+ ${m}`)}</text>`));
  }
  return { svg: out.join('\n'), x, y, w: W, h, r: x + W, b: y + h, cx: x + W / 2 };
}

export default function () {
  const w = 2130, h = 1380;
  const c = [40, 390, 740, 1090, 1440, 1790];
  const body = [];
  const M = (x, y, t) => T(x, y, t, 'mult');

  // ---------------- column 0
  const role = box(c[0], 100, 'Role', { stereo: 'enumeration', values: ['Admin', 'Doctor', 'Staff', 'Patient'] });
  const sched = box(c[0], 270, 'Schedule', { stereo: 'embedded', attrs: ['days : String[]', 'startHour : Number', 'endHour : Number', 'videoStartHour : Number', 'videoEndHour : Number'] });
  const leave = box(c[0], 520, 'DoctorLeave', { attrs: ['_id : ObjectId', 'doctor : User', 'date : String', 'reason : String', 'createdBy : User'], meths: ['addLeave()  // cancels visits'] });
  const mood = box(c[0], 740, 'MoodEntry', { attrs: ['_id : ObjectId', 'patient : User', 'date : String', 'mood : Number (1-5)', 'emotions : String[]', 'sleepHours : Number', 'anxiety : Number (0-10)', 'note : String'], meths: ['saveMood()'] });
  const assess = box(c[0], 1010, 'Assessment', { attrs: ['_id : ObjectId', 'patient : User', 'type : PHQ9 | GAD7', 'answers : Number[]', 'score : Number', 'severity : String', 'riskFlag : Boolean', 'reviewedBy : User', 'reviewedAt : Date'], meths: ['submitAssessment()', 'review()'] });

  // ---------------- column 1
  const user = box(c[1], 100, 'User', { attrs: ['_id : ObjectId', 'fullName : String', 'email : String', 'password : String (bcrypt)', 'role : Role', 'contactNumber : String', 'age : Number', 'gender : String', 'specialization : String', 'consultationFee : Number', 'schedule : Schedule', 'salary : Number', 'commissionRate : Number', 'isActive : Boolean', 'lastLoginAt : Date'], meths: ['matchPassword()', 'hashPassword()'] });
  const msg = box(c[1], 570, 'Message', { attrs: ['_id : ObjectId', 'from : User', 'to : User', 'text : String', 'read : Boolean'], meths: ['sendMessage()', 'markRead()'] });
  const notif = box(c[1], 820, 'Notification', { attrs: ['_id : ObjectId', 'user : User', 'type : String', 'title : String', 'message : String', 'link : String', 'priority : normal | high', 'read : Boolean'], meths: ['notify()', 'markRead()'] });
  const audit = box(c[1], 1110, 'AuditLog', { attrs: ['_id : ObjectId', 'actor : User', 'actorRole : String', 'action : String', 'entity : String', 'entityId : String', 'summary : String', 'ip : String', 'createdAt : Date'] });

  // ---------------- column 2
  const appt = box(c[2], 100, 'Appointment', { attrs: ['_id : ObjectId', 'doctor : User', 'patient : User', 'date : String', 'startTime : String', 'endTime : String', 'mode : VisitMode', 'status : AppointmentStatus', 'holdsSlot : Boolean', 'description : String', 'diagnosis : String', 'prescription : String', 'followUpDate : String', 'consultationFee : Number', 'isInvoiceGenerated : Boolean', 'tests : AppointmentTest[]', 'call : CallInfo', 'cancelledBy : String'], meths: ['bookAppointment()', 'approve()', 'cancel()', 'submitDiagnosis()', 'markNoShow()'] });
  const vmode = box(c[2], 680, 'VisitMode', { stereo: 'enumeration', values: ['In-person  (15 min)', 'Video  (30 min)'] });
  const astat = box(c[2], 830, 'AppointmentStatus', { stereo: 'enumeration', values: ['Pending', 'Approved', 'Completed', 'Cancelled'] });

  // ---------------- column 3
  const at = box(c[3], 100, 'AppointmentTest', { stereo: 'embedded', attrs: ['test : MedicalTest', 'testName : String', 'price : Number', 'status : TestStatus', 'result : String', 'completedAt : Date'], meths: ['respondToTest()', 'completeTest()'] });
  const call = box(c[3], 390, 'CallInfo', { stereo: 'embedded', attrs: ['patientJoinedAt : Date', 'startedAt : Date', 'endedAt : Date', 'durationSec : Number', 'endedBy : String'] });
  const test = box(c[3], 600, 'MedicalTest', { attrs: ['_id : ObjectId', 'testName : String', 'description : String', 'price : Number', 'isActive : Boolean'] });
  const tstat = box(c[3], 820, 'TestStatus', { stereo: 'enumeration', values: ['Suggested', 'Accepted', 'Rejected', 'Completed'] });

  // ---------------- column 4
  const inv = box(c[4], 100, 'Invoice', { attrs: ['_id : ObjectId', 'invoiceNo : String', 'appointment : Appointment', 'patient : User', 'doctor : User', 'items : LineItem[]', 'consultationAmount : Number', 'testsAmount : Number', 'discount : Number', 'amount : Number', 'status : Unpaid | Paid', 'dueDate : String', 'paidAt : Date'], meths: ['generateInvoice()', 'payInvoice()'] });
  const li = box(c[4], 500, 'LineItem', { stereo: 'embedded', attrs: ['label : String', 'type : Consultation | Test | Discount', 'amount : Number'] });
  const pay = box(c[4], 680, 'Payment', { attrs: ['_id : ObjectId', 'invoice : Invoice', 'patient : User', 'amount : Number', 'method : PaymentMethod', 'accountRef : String (masked)', 'transactionId : String', 'status : Success | Failed'] });
  const pm = box(c[4], 940, 'PaymentMethod', { stereo: 'enumeration', values: ['Card', 'bKash', 'Nagad', 'Rocket'] });

  // ---------------- column 5
  const pr = box(c[5], 100, 'PayrollRun', { attrs: ['_id : ObjectId', 'month : String (YYYY-MM)', 'entries : PayrollEntry[]', 'total : Number', 'status : Draft | Paid', 'generatedBy : User', 'paidAt : Date'], meths: ['generatePayroll()', 'payPayroll()'] });
  const pe = box(c[5], 400, 'PayrollEntry', { stereo: 'embedded', attrs: ['user : User', 'baseSalary : Number', 'commissionRate : Number', 'commissionBase : Number', 'commission : Number', 'total : Number'] });
  const exp = box(c[5], 660, 'Expense', { attrs: ['_id : ObjectId', 'title : String', 'category : ExpenseCategory', 'amount : Number', 'date : String', 'note : String', 'createdBy : User'] });
  const ec = box(c[5], 900, 'ExpenseCategory', { stereo: 'enumeration', values: ['Rent', 'Utilities', 'Equipment', 'Medical Supplies', 'Maintenance', 'Marketing', 'Software', 'Other'] });

  const lines = [];
  // User <-> column 0
  lines.push(P([[user.x, 170], [role.r, 170]], 'dep'));
  lines.push(P([[user.x, 340], [sched.r, 340]], 'comp'));
  lines.push(M(user.x - 14, 330, '1'), M(sched.r + 12, 330, '0..1'));
  lines.push(P([[user.x, 400], [355, 400], [355, 600], [leave.r, 600]], 'assoc'));
  lines.push(M(user.x - 12, 392, '1'), M(leave.r + 12, 592, '0..*'));
  lines.push(P([[user.x, 420], [365, 420], [365, 830], [mood.r, 830]], 'assoc'));
  lines.push(M(mood.r + 12, 822, '0..*'));
  lines.push(P([[user.x, 440], [375, 440], [375, 1100], [assess.r, 1100]], 'assoc'));
  lines.push(M(assess.r + 12, 1092, '0..*'));
  // User <-> column 1
  lines.push(P([[user.cx, user.b], [user.cx, msg.y]], 'assoc'));
  lines.push(M(user.cx + 12, user.b + 14, '1'), M(user.cx + 16, msg.y - 8, '0..*'));
  lines.push(P([[user.r, 440], [710, 440], [710, 900], [notif.r, 900]], 'assoc'));
  lines.push(M(user.r + 10, 432, '1'), M(notif.r + 10, 892, '0..*'));
  lines.push(P([[user.r, 400], [725, 400], [725, 1200], [audit.r, 1200]], 'assoc'));
  lines.push(M(audit.r + 12, 1192, '0..*'));
  // User <-> Appointment
  lines.push(P([[user.r, 180], [appt.x, 180]], 'assoc'), T(715, 172, 'patient', 'mult'));
  lines.push(M(user.r + 8, 194, '1'), M(appt.x - 10, 194, '0..*'));
  lines.push(P([[user.r, 240], [appt.x, 240]], 'assoc'), T(715, 232, 'doctor', 'mult'));
  lines.push(M(user.r + 8, 254, '1'), M(appt.x - 10, 254, '0..*'));
  // Appointment compositions and enums
  lines.push(P([[appt.r, 180], [at.x, 180]], 'comp'), M(at.x - 12, 172, '0..*'));
  lines.push(P([[appt.r, 450], [call.x, 450]], 'comp'), M(call.x - 12, 442, '0..1'));
  lines.push(P([[appt.cx, appt.b], [appt.cx, vmode.y]], 'dep'));
  lines.push(P([[appt.r, 560], [1065, 560], [1065, 900], [astat.r, 900]], 'dep'));
  // AppointmentTest -> MedicalTest / TestStatus
  lines.push(P([[at.r, 290], [1415, 290], [1415, 660], [test.r, 660]], 'assoc'));
  lines.push(M(at.r + 12, 282, '0..*'), M(test.r + 10, 652, '1'));
  lines.push(P([[at.r, 250], [1425, 250], [1425, 880], [tstat.r, 880]], 'dep'));
  // Appointment -> Invoice (over the top)
  lines.push(P([[appt.cx, appt.y], [appt.cx, 78], [inv.cx, 78], [inv.cx, inv.y]], 'assoc'));
  lines.push(M(appt.cx + 10, 92, '1'), M(inv.cx + 16, 92, '0..1'));
  // Invoice parts
  lines.push(P([[inv.cx, inv.b], [inv.cx, li.y]], 'comp'), M(inv.cx + 16, li.y - 8, '1..*'));
  lines.push(P([[inv.r, 380], [1765, 380], [1765, 760], [pay.r, 760]], 'assoc'));
  lines.push(M(inv.r + 10, 372, '1'), M(pay.r + 12, 752, '0..*'));
  lines.push(P([[pay.cx, pay.b], [pay.cx, pm.y]], 'dep'));
  // Payroll / expense
  lines.push(P([[pr.cx, pr.b], [pr.cx, pe.y]], 'comp'), M(pr.cx + 16, pe.y - 8, '0..*'));
  lines.push(P([[exp.cx, exp.b], [exp.cx, ec.y]], 'dep'));

  for (const bx of [role, sched, leave, mood, assess, user, msg, notif, audit, appt, vmode, astat, at, call, test, tstat, inv, li, pay, pm, pr, pe, exp, ec]) body.push(bx.svg);
  body.push(...lines);

  return { name: 'mindcare_class_diagram', w, h, svg: doc({ w, h, title: 'MindCare Class Diagram — Domain Model', kind: 'cls', body }) };
}
