// Steven's mini hi-fi player as built (case v3, 60 x 130 x 29 mm, black PLA).
// Shells and thumb cap are the real case meshes (hifi-built-mesh.js, exported from the CAD).
// Internals use the measured outlines from the same CAD with typical board detail added.
// Axes: x across the face, y along the length (USB-C end is +y), z toward the screen.
self.DrawingModels ??= {};
self.DrawingModels['hifi-built'] = (parameters, options) => {
  const G = TechnicalGeometry, M = self.HifiBuiltMesh;
  const Y = y => y - 65;                    // CAD y runs 0..130; centre it
  const k = 1;                           // explosion spread

  const fromMesh = (id, name, data, ex) => {
    const p = G.part(id, name, [0, 0, ex * k]);
    for (let i = 0; i < data.v.length; i += 3) p.vertices.push([data.v[i], data.v[i + 1], data.v[i + 2]]);
    for (let i = 0; i < data.t.length; i += 3) p.triangles.push([data.t[i], data.t[i + 1], data.t[i + 2]]);
    for (let i = 0; i < data.e.length; i += 2) G.line(p, p.vertices[data.e[i]], p.vertices[data.e[i + 1]], 'edge');
    return p;
  };
  const bx = (p, x0, y0, z0, x1, y1, z1, o) => G.box(p, [x0, Y(y0), z0], [x1, Y(y1), z1], o);
  const rect = (p, x0, y0, x1, y1, z, role = 'detail') =>
    G.polyline(p, [[x0, Y(y0), z], [x1, Y(y0), z], [x1, Y(y1), z], [x0, Y(y1), z]], {closed: true, role});

  const back = fromMesh('back', 'Back shell · black PLA', M.back, -142);

  const battery = G.part('battery', 'LiPo · 3.7 V 1200 mAh', [0, 0, -106 * k]);
  bx(battery, -25, 5, 2, 25, 39, 8, {radius: 1.2});
  rect(battery, -21, 9, 21, 35, 8.02);
  G.line(battery, [-21, Y(30), 8.02], [21, Y(30), 8.02], 'texture');

  const tp = G.part('tp4056', 'TP4056 charger', [0, 0, -86 * k]);
  bx(tp, -23, 2.3, 8.3, -6, 28.3, 9.3);
  bx(tp, -19, 2.3, 9.3, -10, 9.6, 12.5, {radius: 1.4});                // USB-C receptacle
  bx(tp, -17.5, 14, 9.3, -11.5, 19, 10.8);                              // TP4056 IC
  bx(tp, -21, 22, 9.3, -19, 24, 10);  bx(tp, -10, 22, 9.3, -8, 24, 10); // status LEDs

  const sd = G.part('sd', 'microSD module', [0, 0, -86 * k]);
  bx(sd, -4, 2.3, 8.3, 20, 52.3, 9.9);
  bx(sd, 1, 2.3, 9.9, 15, 17.5, 12.8, {radius: .3});                    // card socket at the bottom slot
  bx(sd, 3, 30, 9.9, 13, 36, 11.4);                                     // level shifter
  for (let i = 0; i < 6; i++) G.circle(sd, [-1 + i * 3.2, Y(49.5), 9.92], .5, [0, 0, 1], {role: 'detail', segments: 16});

  const boost = G.part('mt3608', 'MT3608 boost', [0, 0, -86 * k]);
  bx(boost, -22.3, 69.5, 2, -5.3, 106.5, 3.2);
  bx(boost, -19, 78, 3.2, -9, 86, 7.2, {radius: .6});                   // inductor
  bx(boost, -17.5, 92, 3.2, -10.5, 99, 8);                              // trim pot
  G.circle(boost, [-14, Y(95.5), 8.02], 1.4, [0, 0, 1], {role: 'detail', segments: 24});

  const sw = G.part('switch', 'Slide switch', [0, 0, -86 * k]);
  bx(sw, 24, 17.6, 11, 28, 26.4, 15);
  bx(sw, 28, 21.2, 12.2, 32, 22.8, 13.8);                               // lever through the side slot

  const perf = G.part('perfboard', 'Perfboard · hand-wired', [0, 0, 22 * k]);
  bx(perf, -25, 55.5, 16.4, 25, 125.5, 18);
  for (let r = 0; r < 3; r++) G.line(perf, [-23, Y(60 + r * 2.54), 18.02], [23, Y(60 + r * 2.54), 18.02], 'texture');

  const board = G.part('board', 'ESP32 · dual-core 240 MHz', [0, 0, -54 * k]);
  bx(board, -24.3, 75.5, 10.6, 4.7, 127, 12.2);                         // ESP32 dev board PCB
  bx(board, -18.3, 88, 9, -0.3, 106, 10.6, {radius: .2});               // WROOM module can, underside
  bx(board, -23.3, 78, 12.2, -20.8, 124, 14.6);                         // header rows into the perfboard
  bx(board, 1.2, 78, 12.2, 3.7, 124, 14.6);
  bx(board, -13, 109, 12.2, -7, 115, 13.3);                             // USB-UART bridge
  bx(board, -18.5, 116.5, 12.2, -15.5, 119.5, 13.6);  bx(board, -3.5, 116.5, 12.2, -0.5, 119.5, 13.6);  // EN / BOOT
  bx(board, -14.3, 120, 9.1, -5.3, 127.5, 12.3, {radius: 1.4});         // USB-C for power and flashing
  for (let i = 0; i < 15; i++) { G.circle(board, [-22.05, Y(80 + i * 2.54), 14.62], .35, [0, 0, 1], {role: 'detail', segments: 10}); G.circle(board, [2.45, Y(80 + i * 2.54), 14.62], .35, [0, 0, 1], {role: 'detail', segments: 10}); }

  const dac = G.part('dac', 'PCM5102A DAC · 32-bit, 112 dB SNR', [0, 0, -30 * k]);
  bx(dac, 6, 91.7, 12.3, 23.5, 123.7, 13.9);
  bx(dac, 11, 108, 11.2, 17, 114.5, 12.3);                              // PCM5102A, TSSOP-20
  bx(dac, 7.5, 117, 13.9, 22, 119.5, 16.4);
  G.circle(dac, [14.5, Y(100), 13.92], 2, [0, 0, 1], {role: 'detail', segments: 24});   // output cap                             // header

  const jack = G.part('jack', '3.5 mm headphone out', [0, 0, -30 * k]);
  bx(jack, 11.5, 92.5, 7.3, 24.5, 98.5, 12.3, {radius: .4});
  G.lathe(jack, [[0, 0], [0, 3], [2, 3], [2, 0]], {axis: 'x', at: [24.5, Y(95.5), 9.8], segments: 40});

  const joy = G.part('joystick', '5-way joystick', [0, 0, 44 * k]);
  bx(joy, -19, 21, 13.7, 19, 46, 15.3);
  bx(joy, -6.5, 27, 15.3, 6.5, 40, 21.7, {radius: .4});
  G.lathe(joy, [[0, 0], [0, 2.4], [5.8, 2.4], [5.8, 1.6], [7.6, 1.6], [7.6, 0]], {axis: 'z', at: [0, Y(33.5), 21.7], segments: 40});

  const tft = G.part('tft', '2.0" IPS TFT · 240 × 320', [0, 0, 72 * k]);
  bx(tft, -19, 64, 23, 19, 125, 24.6);
  bx(tft, -17.5, 68.5, 24.6, 17.5, 117, 27);
  rect(tft, -15.3, 71.5, 15.3, 112.3, 27.02);                           // active area, 30.6 x 40.8
  for (let i = 0; i < 8; i++) G.circle(tft, [-8.9 + i * 2.54, Y(66), 24.62], .45, [0, 0, 1], {role: 'detail', segments: 14});

  const front = fromMesh('front', 'Front shell · black PLA', M.front, 118);
  const cap = fromMesh('cap', 'Thumb cap · 18 mm', M.cap, 154);

  return TechnicalProjection.render([back, battery, tp, sd, boost, sw, board, dac, jack, perf, joy, tft, front, cap],
    {...options, camera: {azimuth: -118, elevation: 30, roll: 0}});
};
