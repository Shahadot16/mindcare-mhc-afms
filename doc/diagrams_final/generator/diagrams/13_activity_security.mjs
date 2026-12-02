import { doc, T, P, action, decision, terminal, startNode, endNode } from '../lib.mjs';

export default function () {
  const w = 1300, h = 1420;
  const M = 640, Lx = 250, R = 1040;
  const b = [];
  const fl = (pts, label, lx, ly) => { b.push(P(pts, 'flow')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const alt = (pts, label, lx, ly) => { b.push(P(pts, 'alt')); if (label) b.push(T(lx, ly, label, 'lbl')); };
  const st = (x, y, t) => b.push(T(x, y, t, 'st'));
  const AW = 210, AH = 50;

  // main column
  b.push(startNode(M, 120));
  b.push(action(M, 190, AW, AH, 'Open Login Page'));
  fl([[M, 131], [M, 165]]);
  b.push(action(M, 280, AW, AH, 'Submit Email\nand Password'));
  fl([[M, 215], [M, 255]]);
  b.push(decision(M, 385, 170, 84, 'Within rate\nlimit?'));
  fl([[M, 305], [M, 343]]);
  st(M + 115, 425, '20 attempts / 15 min');
  b.push(action(R, 385, AW, AH, 'Block: Too Many\nAttempts', 'action-grey'));
  fl([[M + 85, 385], [R - AW / 2, 385]], 'No', 800, 375);
  alt([[R, 360], [R, 280], [M + AW / 2, 280]], 'Try again later', 870, 270);

  b.push(action(M, 490, AW, AH, 'Find User by Email,\nCompare bcrypt Hash'));
  fl([[M, 427], [M, 465]], 'Yes', M + 18, 450);
  b.push(decision(M, 595, 170, 84, 'Credentials\nvalid?'));
  fl([[M, 515], [M, 553]]);
  b.push(decision(M, 715, 170, 84, 'Account\nactive?'));
  fl([[M, 637], [M, 673]], 'Yes', M + 18, 658);
  b.push(terminal(R, 715, 230, 42, 'ACCOUNT DISABLED (403)'));
  fl([[M + 85, 715], [R - 115, 715]], 'No', 800, 705);
  b.push(action(M, 820, AW, AH, 'Sign JWT (id, role),\nSave lastLoginAt'));
  fl([[M, 757], [M, 795]], 'Yes', M + 18, 780);
  b.push(action(M, 910, 250, AH, 'Load Role-Based Menu\n(Admin / Doctor / Staff / Patient)'));
  fl([[M, 845], [M, 885]]);
  b.push(action(M, 1000, AW, AH, 'Redirect to Dashboard'));
  fl([[M, 935], [M, 975]]);
  b.push(action(M, 1090, 250, AH, 'Each API Call: protect()\nverifies Bearer JWT'));
  fl([[M, 1025], [M, 1065]]);
  b.push(decision(M, 1195, 170, 84, 'Token valid and\nrole authorised?'));
  fl([[M, 1115], [M, 1153]]);
  b.push(terminal(R, 1195, 240, 42, '401 / 403 — LOGIN AGAIN'));
  fl([[M + 85, 1195], [R - 120, 1195]], 'No', 800, 1185);
  b.push(action(M, 1295, AW, AH, 'Serve Request'));
  fl([[M, 1237], [M, 1270]], 'Yes', M + 18, 1255);
  b.push(endNode(M, 1365));
  fl([[M, 1320], [M, 1352]]);

  // left column: error and password reset
  b.push(action(Lx, 595, 190, AH, 'Display Error', 'action-grey'));
  fl([[M - 85, 595], [Lx + 95, 595]], 'No', 470, 585);
  b.push(decision(Lx, 705, 160, 80, 'Forgot\npassword?'));
  fl([[Lx, 620], [Lx, 665]]);
  alt([[Lx - 80, 705], [70, 705], [70, 290], [M - AW / 2, 290]], 'Retry', 70, 500);
  b.push(action(Lx, 810, 200, AH, 'Request Reset Link'));
  fl([[Lx, 745], [Lx, 785]], 'Yes', Lx + 18, 768);
  b.push(action(Lx, 905, 220, AH, 'Email One-time Link\n(SHA-256 hashed, 30 min)'));
  fl([[Lx, 835], [Lx, 880]]);
  st(Lx, 945, 'same reply whether or not the email exists');
  b.push(action(Lx, 1010, 200, AH, 'Choose New Password\n(min 6 characters)'));
  fl([[Lx, 930], [Lx, 985]]);
  b.push(decision(Lx, 1115, 160, 80, 'Token valid,\nnot expired?'));
  fl([[Lx, 1035], [Lx, 1075]]);
  alt([[Lx - 80, 1115], [100, 1115], [100, 820], [Lx - 100, 820]], 'Request again', 100, 980);
  b.push(action(Lx, 1215, 220, AH, 'Save New Password,\nLog auth.password.reset'));
  fl([[Lx, 1155], [Lx, 1190]], 'Yes', Lx + 18, 1172);
  b.push(terminal(Lx, 1310, 200, 42, 'RETURN TO LOGIN'));
  fl([[Lx, 1240], [Lx, 1289]]);

  return { name: 'activity_diagram_user_security', w, h, svg: doc({ w, h, title: 'Activity Diagram — Authentication and Session Security', kind: 'activity', body: b }) };
}
