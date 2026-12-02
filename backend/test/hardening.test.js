// Regression tests for the security and correctness fixes from the code review.
// Uses its own database. Run: npm test
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';

process.env.JWT_SECRET ||= 'test-secret';
process.env.AUTH_RATE_LIMIT = '1000';
const MONGO_URI = process.env.MONGO_URI_TEST_HARDENING || 'mongodb://127.0.0.1:27017/mhc_afms_test_hardening';

const { default: app } = await import('../src/app.js');
const { default: User } = await import('../src/models/User.js');
const { default: Appointment } = await import('../src/models/Appointment.js');
const { default: Message } = await import('../src/models/Message.js');
const { addDays, toDateStr } = await import('../src/utils/time.js');
const { validateEnv } = await import('../src/config/env.js');

const api = request(app);
const users = {};
const tokens = {};
const auth = (k) => ({ Authorization: `Bearer ${tokens[k]}` });
const login = async (email, password = 'secret1') => (await api.post('/api/auth/login').send({ email, password })).body.token;
const day = (n) => addDays(toDateStr(), n);
const everyDay = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

before(async () => {
  await mongoose.connect(MONGO_URI);
  await mongoose.connection.dropDatabase();
  await Appointment.syncIndexes();
  users.admin = await User.create({ fullName: 'Admin', email: 'admin@h.com', password: 'secret1', role: 'Admin', salary: 50000 });
  users.staff = await User.create({ fullName: 'Staff', email: 'staff@h.com', password: 'secret1', role: 'Staff', salary: 20000 });
  users.doctor = await User.create({
    fullName: 'Dr. Hard', email: 'doc@h.com', password: 'secret1', role: 'Doctor', specialization: 'Psychiatrist',
    consultationFee: 1000, salary: 10000, schedule: { days: everyDay, startHour: 0, endHour: 24 },
  });
  users.patient = await User.create({ fullName: 'Pat Hard', email: 'p@h.com', password: 'secret1', role: 'Patient' });
  for (const [k, e] of [['admin', 'admin@h.com'], ['staff', 'staff@h.com'], ['doctor', 'doc@h.com'], ['patient', 'p@h.com']]) tokens[k] = await login(e);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('sessions and input', () => {
  test('changing the password signs out older sessions and hands back a working token', async () => {
    const old = tokens.patient;
    await new Promise((r) => setTimeout(r, 1100)); // tokens carry whole seconds
    const r = await api.put('/api/auth/profile').set(auth('patient')).send({ currentPassword: 'secret1', newPassword: 'secret2' });
    assert.equal(r.status, 200);
    assert.ok(r.body.token);
    assert.equal((await api.get('/api/auth/me').set({ Authorization: `Bearer ${old}` })).status, 401);
    assert.equal((await api.get('/api/auth/me').set({ Authorization: `Bearer ${r.body.token}` })).status, 200);
    tokens.patient = r.body.token;
  });

  test('login and sign-up reject non-text input and bad emails instead of crashing', async () => {
    assert.equal((await api.post('/api/auth/login').send({ email: { $ne: '' }, password: 'x' })).status, 400);
    assert.equal((await api.post('/api/auth/login').send({ email: 'a@b.com', password: { a: 1 } })).status, 400);
    assert.equal((await api.post('/api/auth/register').send({ fullName: 'X', email: 'not-an-email', password: 'secret1' })).status, 400);
    assert.equal((await api.post('/api/auth/register').send({ fullName: ['X'], email: 'a@b.com', password: 'secret1' })).status, 400);
  });

  test('the reset link is returned only to the local machine, and only without real email', async () => {
    const r = await api.post('/api/auth/forgot-password').send({ email: 'p@h.com' });
    assert.equal(r.status, 200);
    assert.ok(r.body.devResetUrl); // supertest connects from loopback
  });

  test('configuration check: missing or weak secrets are refused in production', () => {
    assert.throws(() => validateEnv({ MONGO_URI: 'x' }), /JWT_SECRET is not set/);
    assert.throws(() => validateEnv({ MONGO_URI: 'x', JWT_SECRET: 'short', NODE_ENV: 'production' }), /at least 32/);
    assert.doesNotThrow(() => validateEnv({ MONGO_URI: 'x', JWT_SECRET: 'a'.repeat(40), NODE_ENV: 'production', CLIENT_URL: 'https://a.b', TURN_URL: 'turn:x' }));
  });
});

describe('messages', () => {
  test('a long conversation shows the latest messages, not the oldest', async () => {
    await Appointment.create({
      doctor: users.doctor._id, patient: users.patient._id, date: day(2), startTime: '10:00', endTime: '10:15',
      status: 'Approved', consultationFee: 1000,
    });
    const docs = Array.from({ length: 520 }, (_, i) => ({
      from: i % 2 ? users.doctor._id : users.patient._id, to: i % 2 ? users.patient._id : users.doctor._id,
      text: `m${i}`, createdAt: new Date(Date.now() - (520 - i) * 1000),
    }));
    await Message.insertMany(docs);
    const r = await api.get(`/api/messages/${users.doctor._id}`).set(auth('patient'));
    assert.equal(r.status, 200);
    assert.equal(r.body.length, 500);
    assert.equal(r.body.at(-1).text, 'm519'); // newest last
    assert.equal(r.body[0].text, 'm20');
  });
});

describe('appointments', () => {
  let pending;
  test('booking limits: reason length and how far ahead', async () => {
    const long = await api.post('/api/appointments').set(auth('patient')).send({ doctorId: users.doctor._id, date: day(5), startTime: '09:00', description: 'x'.repeat(1001) });
    assert.equal(long.status, 400);
    const far = await api.post('/api/appointments').set(auth('patient')).send({ doctorId: users.doctor._id, date: day(400), startTime: '09:00' });
    assert.equal(far.status, 400);
    pending = await api.post('/api/appointments').set(auth('patient')).send({ doctorId: users.doctor._id, date: day(5), startTime: '09:00', description: 'Sleep trouble' });
    assert.equal(pending.status, 201);
  });

  test('staff can search appointments by patient name', async () => {
    const hit = await api.get('/api/appointments').query({ search: 'pat hard' }).set(auth('staff'));
    assert.ok(hit.body.length >= 1);
    const miss = await api.get('/api/appointments').query({ search: 'nobody-here' }).set(auth('staff'));
    assert.equal(miss.body.length, 0);
  });

  test('an appointment whose time has passed cannot be approved', async () => {
    const past = await Appointment.create({
      doctor: users.doctor._id, patient: users.patient._id, date: day(-3), startTime: '09:00', endTime: '09:15', status: 'Pending', holdsSlot: false, consultationFee: 1000,
    });
    assert.equal((await api.patch(`/api/appointments/${past._id}/approve`).set(auth('staff'))).status, 400);
  });

  test('approving twice is refused, and a patient cannot cancel a video visit that has started', async () => {
    const id = pending.body._id;
    assert.equal((await api.patch(`/api/appointments/${id}/approve`).set(auth('staff'))).status, 200);
    assert.equal((await api.patch(`/api/appointments/${id}/approve`).set(auth('staff'))).status, 400);

    const s = new Date(Date.now() - 5 * 60 * 1000);
    const p = (n) => String(n).padStart(2, '0');
    const started = await Appointment.create({
      doctor: users.doctor._id, patient: users.patient._id, date: toDateStr(s), startTime: `${p(s.getHours())}:${p(s.getMinutes())}`, endTime: '23:59',
      mode: 'Video', status: 'Approved', holdsSlot: false, consultationFee: 1000, call: { startedAt: new Date() },
    });
    assert.equal((await api.patch(`/api/appointments/${started._id}/cancel`).set(auth('patient'))).status, 400);
  });

  test('deactivating a doctor cancels their upcoming visits and tells the patients', async () => {
    const extra = await User.create({
      fullName: 'Dr. Leaving', email: 'leave@h.com', password: 'secret1', role: 'Doctor', specialization: 'GP',
      consultationFee: 500, schedule: { days: everyDay, startHour: 0, endHour: 24 },
    });
    const a = await Appointment.create({
      doctor: extra._id, patient: users.patient._id, date: day(4), startTime: '11:00', endTime: '11:15', status: 'Approved', consultationFee: 500,
    });
    const r = await api.put(`/api/users/${extra._id}`).set(auth('admin')).send({ isActive: false });
    assert.equal(r.status, 200);
    const after = await Appointment.findById(a._id);
    assert.equal(after.status, 'Cancelled');
    assert.equal(after.holdsSlot, false);
    const bell = await api.get('/api/notifications').set(auth('patient'));
    assert.ok(bell.body.items.some((n) => /no longer available/.test(n.message)));
  });
});

describe('payroll', () => {
  test('a payroll run can be paid only once', async () => {
    const month = toDateStr().slice(0, 7);
    const run = await api.post('/api/payroll').set(auth('admin')).send({ month });
    assert.equal(run.status, 201);
    const [first, second] = await Promise.all([
      api.patch(`/api/payroll/${run.body._id}/pay`).set(auth('admin')),
      api.patch(`/api/payroll/${run.body._id}/pay`).set(auth('admin')),
    ]);
    assert.deepEqual([first.status, second.status].sort(), [200, 400]);
  });
});
