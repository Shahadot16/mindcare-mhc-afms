import { doc, line, T, P, action, decision, terminal, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1320, h = 1160;
  const PA = 230, SY = 650, DR = 990;
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const alt = (pts, label, lx, ly) => { b.push(P(pts, 'alt')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));

  [['Patient', PA], ['System (Socket.io + WebRTC)', SY], ['Doctor', 1080]].forEach(([t, x]) => b.push(T(x, 100, t, 'part-text')));
  [440, 860].forEach((x) => b.push(line(x, 115, x, h - 30, 'part-line')));

  // reminders
  b.push(startNode(SY, 140));
  b.push(action(SY, 215, 220, 52, 'Send Reminders\n(1 hour and 10 min before)'));
  fl([[SY, 151], [SY, 189]]);
  b.push(action(PA, 215, 180, 48, 'Open Call Page'));
  fl([[SY - 110, 215], [PA + 90, 215]]);
  b.push(action(DR, 215, 200, 52, 'Open Video Call\n(up to 5 min early)'));
  fl([[SY + 110, 215], [DR - 100, 215]]);

  // join window
  b.push(decision(SY, 330, 170, 80, 'Call window\nopen?'));
  fl([[PA, 239], [PA, 330], [SY - 85, 330]]);
  st(800, 372, 'opens 10 min early,\ncloses 10 min after end');
  alt([[SY + 85, 330], [800, 330], [800, 285], [PA + 60, 285], [PA + 60, 239]], 'No — show countdown / closed', 560, 275);

  b.push(action(PA, 430, 180, 48, 'Camera and\nMic Test'));
  fl([[SY, 370], [SY, 400], [PA + 120, 400], [PA + 120, 430], [PA + 90, 430]], 'Yes', 470, 390);
  b.push(action(PA, 525, 180, 48, 'Enter Waiting Room'));
  fl([[PA, 454], [PA, 501]]);
  b.push(action(SY, 525, 200, 48, 'Notify Doctor:\nPatient Waiting'));
  fl([[PA + 90, 525], [SY - 100, 525]]);

  // doctor admits or marks no-show
  b.push(decision(DR, 525, 160, 80, 'Patient in\nwaiting room?'));
  fl([[DR, 241], [DR, 485]]);
  fl([[SY + 100, 525], [DR - 80, 525]]);
  b.push(terminal(1190, 640, 190, 42, 'CANCELLED (NO-SHOW)'));
  fl([[DR + 80, 525], [1190, 525], [1190, 619]], 'No (10 min late)', 1185, 515);
  b.push(action(DR, 640, 180, 48, 'Admit Patient'));
  fl([[DR, 565], [DR, 616]], 'Yes', DR + 18, 592);

  // call
  b.push(action(SY, 640, 220, 52, 'Exchange Offer / Answer /\nICE via Socket.io'));
  fl([[DR - 90, 640], [SY + 110, 640]]);
  b.push(action(SY, 740, 230, 52, 'Peer-to-Peer Audio / Video\n(free STUN, optional TURN)'));
  fl([[SY, 666], [SY, 714]]);
  st(800, 800, 'mute, camera off,\nscreen share, chat');
  b.push(decision(SY, 850, 170, 80, 'Connection\ndropped?'));
  fl([[SY, 766], [SY, 810]]);
  b.push(action(PA, 850, 180, 48, 'Rejoin Call'));
  fl([[SY - 85, 850], [PA + 90, 850]], 'Yes', 470, 840);
  alt([[PA, 826], [PA, 640], [SY - 110, 640]], 'Re-signal', 330, 630);

  b.push(action(SY, 955, 230, 52, 'End Call (doctor, patient\nor time limit)'));
  fl([[SY, 890], [SY, 929]], 'No', SY + 16, 910);
  st(800, 918, '5-min warning first');
  b.push(action(SY, 1045, 220, 48, 'Save Duration\nand endedBy'));
  fl([[SY, 981], [SY, 1021]]);
  b.push(action(DR, 1045, 200, 52, 'Record Diagnosis\nand Prescription'));
  fl([[SY + 110, 1045], [DR - 100, 1045]]);
  b.push(endNode(DR, 1115));
  fl([[DR, 1071], [DR, 1102]]);

  return { name: 'activity_diagram_video_consultation', w, h, svg: doc({ w, h, title: 'Activity Diagram — Video Consultation', kind: 'activity', body: b }) };
}
