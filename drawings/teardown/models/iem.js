// Generic single-dynamic-driver in-ear monitor. Illustrative construction and dimensions;
// not the Moondrop Aria 2's actual shell design.
self.DrawingModels ??= {};
self.DrawingModels.iem = (parameters, options) => {
  const G = TechnicalGeometry;
  const arc = (x0, r0, x1, r1, n, bulge) => Array.from({length: n + 1}, (_, i) => {
    const t = i / n; return [x0 + (x1 - x0) * t, r0 + (r1 - r0) * t + bulge * Math.sin(Math.PI * t)];
  });
  // Everything is turned about the X axis (the sound path runs toward +x, into the ear).
  const face = G.part('faceplate', 'Faceplate', [-26, 0, 0]);
  G.lathe(face, [[-11, 0], ...arc(-11, 6.5, -8.6, 9.6, 8, .6), [-8, 9.6], [-8, 0]], {creaseAngle: 18});
  G.ring(face, -10.2, 4.2, {role: 'detail'});

  const back = G.part('rear-shell', 'Rear shell', [-12, 0, 0]);
  G.lathe(back, [[-8, 9.6], [-1.5, 9.8], [-1.5, 8.8], [-7.2, 8.6], [-7.2, 0], [-8, 0]]);

  const driver = G.part('driver', '10 mm dynamic driver', [3, 0, 0]);
  G.lathe(driver, [[-1.2, 5.2], [1.4, 5.2], [1.4, 4.4], ...arc(1.4, 4.4, 2.6, 0, 8, .8).slice(1), [-1.2, 0]], {creaseAngle: 18});
  G.ring(driver, 1.6, 2.8, {role: 'detail'});
  G.ring(driver, 1.5, 3.8, {role: 'detail'});

  const front = G.part('front-shell', 'Front shell', [16, 0, 0]);
  G.lathe(front, [[-1.4, 9.8], ...arc(-1.4, 9.8, 8, 4.2, 12, 1.6).slice(1), [11, 3.4], [11, 2.6], [7.4, 2.6], ...arc(7.4, 3.2, -.6, 8.8, 10, 1.2).slice(1), [-1.4, 8.8]], {creaseAngle: 18});
  G.circle(front, [3, 0, 8.7], .7, [0, 0, 1], {role: 'detail', segments: 48});   // vent

  const nozzle = G.part('nozzle', 'Nozzle and filter', [30, 0, 0]);
  G.lathe(nozzle, [[11, 3.3], [15.4, 3.3], [15.4, 3.75], [16.6, 3.75], [16.6, 2.5], [11, 2.5]]);
  const mesh = G.piece();
  G.lathe(mesh, [[16.62, 0], [16.62, 2.5], [16.75, 2.5], [16.75, 0]]);
  for (let k = -2; k <= 2; k++) G.line(mesh, [16.78, k * .9, -Math.sqrt(6.2 - (k * .9) ** 2)], [16.78, k * .9, Math.sqrt(6.2 - (k * .9) ** 2)], 'texture');
  G.merge(nozzle, mesh);

  const tip = G.part('eartip', 'Silicone ear tip', [48, 0, 0]);
  G.lathe(tip, [[13, 2.4], [13, 3.2], [16.6, 3.2], ...arc(16.6, 3.2, 13.4, 5.7, 8, .6).slice(1), [12.8, 6.4], ...arc(12.8, 6.4, 18.2, 3.6, 10, .9).slice(1), [18.2, 2.4]], {creaseAngle: 20});

  // 2-pin cable plug, removed straight up out of the rear shell
  const plug = G.part('plug', '2-pin cable', [0, 0, 18]);
  const pins = G.piece();
  G.box(plug, [-7, -2.2, 10.6], [-3.4, 2.2, 15.4], {radius: .8});
  G.lathe(pins, [[0, .32], [2.4, .32], [2.4, 0], [0, 0]], {segments: 24});
  G.transform(pins, {origin: [-6.1, 0, 8.4], ...G.along('z')});
  G.merge(plug, pins);
  const pin2 = G.piece();
  G.lathe(pin2, [[0, .32], [2.4, .32], [2.4, 0], [0, 0]], {segments: 24});
  G.transform(pin2, {origin: [-4.3, 0, 8.4], ...G.along('z')});
  G.merge(plug, pin2);
  const cable = G.piece();
  const path = Array.from({length: 25}, (_, i) => { const t = i / 24; return [-5.2 - 14 * t, 0, 15.4 + 22 * t - 8 * t * t]; });
  G.sweep(cable, path, Array.from({length: 16}, (_, i) => [1.1 * Math.cos(i * Math.PI / 8), 1.1 * Math.sin(i * Math.PI / 8)]), {lines: 'ends'});
  G.merge(plug, cable);

  return TechnicalProjection.render([face, back, driver, front, nozzle, tip, plug], {...options, camera: {azimuth: -62, elevation: 22, roll: 0}});
};
