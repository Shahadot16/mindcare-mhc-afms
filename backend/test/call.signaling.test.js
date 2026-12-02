// Socket tests for the video call signaling relay (join, admit, offer/answer/ICE, end).
// Uses its own database, so it can run next to api.test.js. Run: npm test
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { io as connect } from 'socket.io-client';

process.env.JWT_SECRET ||= 'test-secret';
process.env.DISABLE_JOBS = 'true';
const MONGO_URI = process.env.MONGO_URI_TEST_CALL || 'mongodb://127.0.0.1:27017/mhc_afms_test_call';

const { default: User } = await import('../src/models/User.js');
const { default: Appointment } = await import('../src/models/Appointment.js');
const { initSocket } = await import('../src/services/socket.service.js');
const { toDateStr } = await import('../src/utils/time.js');

let server, url, appt;
const sockets = [];
const users = {};

const tokenFor = (u) => jwt.sign({ id: String(u._id) }, process.env.JWT_SECRET);
const pad = (n) => String(n).padStart(2, '0');

/** Opens a socket for a user and waits until it is connected. */
async function client(user) {
  const s = connect(url, { auth: { token: tokenFor(user) }, transports: ['websocket'], forceNew: true });
  sockets.push(s);
  await new Promise((resolve, reject) => { s.once('connect', resolve); s.once('connect_error', reject); });
  return s;
}
const ask = (s, event, payload) => new Promise((resolve) => s.emit(event, { id: String(appt._id), ...payload }, resolve));
/** Resolves with the payload if `event` arrives within `ms`, otherwise with null. */
const wait = (s, event, ms = 250) => new Promise((resolve) => {
  const t = setTimeout(() => { s.off(event, on); resolve(null); }, ms);
  const on = (p) => { clearTimeout(t); resolve(p ?? true); };
  s.once(event, on);
});

before(async () => {
  await mongoose.connect(MONGO_URI);
  await mongoose.connection.dropDatabase();

  users.doctor = await User.create({
    fullName: 'Dr. Call', email: 'doc@c.com', password: 'secret1', role: 'Doctor', specialization: 'Psychiatrist', consultationFee: 1000, salary: 10000,
  });
  users.patient = await User.create({ fullName: 'Pat Call', email: 'p1@c.com', password: 'secret1', role: 'Patient' });
  users.outsider = await User.create({ fullName: 'Pat Other', email: 'p2@c.com', password: 'secret1', role: 'Patient' });

  const s = new Date(Date.now() - 60 * 1000); // started a minute ago, so the call is open now
  appt = await Appointment.create({
    doctor: users.doctor._id, patient: users.patient._id, date: toDateStr(s), startTime: `${pad(s.getHours())}:${pad(s.getMinutes())}`,
    endTime: '23:59', mode: 'Video', status: 'Approved', holdsSlot: false, consultationFee: 1000,
  });

  server = http.createServer();
  initSocket(server);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  sockets.forEach((s) => s.disconnect());
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('call signaling', () => {
  let doc, doc2, pat, pat2;

  test('someone outside the appointment cannot join', async () => {
    const out = await client(users.outsider);
    const r = await ask(out, 'call:join');
    assert.equal(r.ok, false);
  });

  test('doctor and patient join; the patient waits to be admitted', async () => {
    doc = await client(users.doctor);
    pat = await client(users.patient);
    assert.deepEqual(await ask(doc, 'call:join'), { ok: true, who: 'doctor', admitted: false });
    assert.deepEqual(await ask(pat, 'call:join'), { ok: true, who: 'patient', admitted: false });
  });

  test('nothing is relayed before the doctor admits the patient', async () => {
    const seen = wait(pat, 'call:signal');
    doc.emit('call:signal', { id: String(appt._id), data: { type: 'offer', sdp: {} } });
    assert.equal(await seen, null);
    const ready = wait(doc, 'call:peer-ready');
    pat.emit('call:ready', { id: String(appt._id) });
    assert.equal(await ready, null);
  });

  test('only the doctor can admit', async () => {
    assert.equal((await ask(pat, 'call:admit')).ok, false);
    const admitted = wait(pat, 'call:admitted');
    assert.equal((await ask(doc, 'call:admit')).ok, true);
    assert.ok(await admitted);
  });

  test('offer, answer and ICE candidates are relayed, but only from the right side', async () => {
    const ready = wait(doc, 'call:peer-ready');
    pat.emit('call:ready', { id: String(appt._id) });
    assert.ok(await ready);

    const id = String(appt._id);
    let got = wait(pat, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'offer', sdp: { s: 1 } } });
    assert.deepEqual((await got).data, { type: 'offer', sdp: { s: 1 } });

    got = wait(doc, 'call:signal');
    pat.emit('call:signal', { id, data: { type: 'answer', sdp: { s: 2 } } });
    assert.equal((await got).from, 'patient');

    got = wait(doc, 'call:signal');
    pat.emit('call:signal', { id, data: { type: 'candidate', candidate: { c: 1 } } });
    assert.ok(await got);

    // a patient may not send an offer, a doctor may not send an answer
    got = wait(doc, 'call:signal');
    pat.emit('call:signal', { id, data: { type: 'offer', sdp: {} } });
    assert.equal(await got, null);
    got = wait(pat, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'answer', sdp: {} } });
    assert.equal(await got, null);
  });

  test('unknown message types and oversized messages are dropped', async () => {
    const id = String(appt._id);
    let got = wait(pat, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'run-this', code: 1 } });
    assert.equal(await got, null);
    got = wait(pat, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'offer', sdp: 'x'.repeat(40 * 1024) } });
    assert.equal(await got, null);
  });

  test('a second tab of the same user does not receive its own messages', async () => {
    doc2 = await client(users.doctor);
    pat2 = await client(users.patient);
    await ask(doc2, 'call:join');
    await ask(pat2, 'call:join');
    const id = String(appt._id);
    const own = wait(doc2, 'call:signal');
    const patA = wait(pat, 'call:signal');
    const patB = wait(pat2, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'candidate', candidate: { c: 2 } } });
    assert.equal(await own, null);
    assert.ok(await patA);
    assert.ok(await patB);
  });

  test('ending the call tells everyone, saves it, and stops the relay', async () => {
    const id = String(appt._id);
    const ended = wait(pat, 'call:ended');
    assert.equal((await ask(pat, 'call:end')).ok, false); // only the doctor can end it
    assert.equal((await ask(doc, 'call:end')).ok, true);
    assert.equal((await ended).by, 'Doctor');
    assert.ok((await Appointment.findById(id)).call.endedAt);

    const got = wait(pat, 'call:signal');
    doc.emit('call:signal', { id, data: { type: 'candidate', candidate: {} } });
    assert.equal(await got, null);
    assert.equal((await ask(pat, 'call:join')).ok, false); // the call is over
  });
});
