// Next revision, concept: custom PCB, thinner chassis (60 x 116 x 15.5 mm, about half the
// as-built depth) and an Adafruit ANO click wheel. Part sizes are from datasheets
// (ESP32-WROOM-32 18 x 25.5 x 3.1, PCM5102A TSSOP-20, ANO breakout 38 x 35.6, 2.0" IPS panel);
// the layout is a concept, not CAD.
self.DrawingModels ??= {};
self.DrawingModels['hifi-next'] = (parameters, options) => {
  const G = TechnicalGeometry;
  const W = 60, H = 116, R = 8, lift = 46;
  const scr = {w: 32, h: 42.5, cy: 25};     // display window
  const whl = {cy: -30, r: 13.5};           // ANO wheel

  const shell = G.part('shell', 'Rear shell · cream', [0, 0, 0]);
  const ang = G.ringAngles(W, H, R);
  const ringAt = (w, h, r, z) => G.roundedRing(w, h, r, {z, angles: ang});
  G.loft(shell, [ringAt(W - 3, H - 3, R - 1.5, 0), ringAt(W, H, R, 2.6), ringAt(W, H, R, 12.4), ringAt(W - 3, H - 3, R - 1.5, 12.4), ringAt(W - 3, H - 3, R - 1.5, 1.4)], {lines: 'none'});
  G.polyline(shell, ringAt(W, H, R, 12.4), {closed: true, role: 'outline'});
  G.polyline(shell, ringAt(W, H, R, 2.6), {closed: true, role: 'detail'});
  G.polyline(shell, [[-6, -H / 2 - .02, 6], [6, -H / 2 - .02, 6], [6, -H / 2 - .02, 9.4], [-6, -H / 2 - .02, 9.4]], {closed: true, role: 'detail'});  // USB-C
  G.circle(shell, [-18, H / 2 + .02, 8.6], 3, [0, 1, 0], {role: 'detail', segments: 48});                                                         // 3.5 mm

  const battery = G.part('battery', 'LiPo · 1200 mAh, 6 mm', [0, 0, lift]);
  G.box(battery, [-25, -14, 1.4], [25, 22, 7.2], {radius: 1.5});
  G.polyline(battery, [[-21, -10, 7.22], [21, -10, 7.22], [21, 18, 7.22], [-21, 18, 7.22]], {closed: true, role: 'detail'});

  const pcb = G.part('pcb', 'Custom PCB · ESP32 + PCM5102A', [0, 0, lift * 2]);
  G.extrude(pcb, G.roundedRectangle(W - 4.4, H - 4.4, R - 2.2), {depth: 1});
  const on = G.piece();
  G.box(on, [-9, 10, 1], [9, 35.5, 4.1], {radius: .3});                 // ESP32-WROOM-32
  G.polyline(on, [[-8, 29.5, 4.12], [8, 29.5, 4.12], [8, 34.5, 4.12], [-8, 34.5, 4.12]], {closed: true, role: 'detail'});
  G.box(on, [13, 14, 1], [19.5, 18.4, 2.2]);                            // PCM5102A
  G.box(on, [12, 4, 1], [15, 7, 1.9]);  G.box(on, [17, 4, 1], [20, 7, 1.9]);   // output caps
  G.box(on, [12, 22, 1], [26, 37, 2.8], {radius: .3});                  // push-push microSD socket
  G.box(on, [-4.5, -H / 2 + 2.4, 1], [4.5, -H / 2 + 9.8, 4.2], {radius: 1.4});  // USB-C
  G.box(on, [-22, 6, 1], [-15, 11, 2]);                                 // charger IC
  const jack = G.piece();
  G.lathe(jack, [[0, 0], [0, 3], [12, 3], [12, 0]], {segments: 40});
  G.transform(jack, {origin: [-18, H / 2 - 14, 4.6], xAxis: [0, 1, 0], yAxis: [-1, 0, 0], zAxis: [0, 0, 1]});
  G.merge(on, jack);
  G.merge(pcb, on);
  G.transform(pcb, {origin: [0, 0, 7.6]});
  pcb.explosion = [0, 0, lift * 2];

  const ano = G.part('encoder', 'ANO click wheel encoder', [0, 0, lift * 3]);
  G.box(ano, [-15, whl.cy - 15, 11.8], [15, whl.cy + 15, 13.4], {radius: 1.5});
  G.lathe(ano, [[0, 0], [0, 12], [1.2, 12], [1.2, 0]], {axis: 'z', at: [0, whl.cy, 13.4], segments: 64});

  const disp = G.part('display', '2.0" IPS · 240 × 320', [0, 0, lift * 3]);
  G.box(disp, [-18.2, scr.cy - 26, 11.8], [18.2, scr.cy + 24.5, 14.2]);
  G.polyline(disp, [[-15.3, scr.cy - 20.4, 14.22], [15.3, scr.cy - 20.4, 14.22], [15.3, scr.cy + 20.4, 14.22], [-15.3, scr.cy + 20.4, 14.22]], {closed: true, role: 'detail'});

  const face = G.part('faceplate', 'Faceplate · cream', [0, 0, lift * 4.2]);
  G.extrude(face, G.roundedRectangle(W, H, R), {depth: 1.6, holes: [
    G.roundedRectangle(scr.w, scr.h, 2, {center: [0, scr.cy]}),
    Array.from({length: 96}, (_, i) => [Math.cos(i * Math.PI / 48) * (whl.r + .5), whl.cy + Math.sin(i * Math.PI / 48) * (whl.r + .5)])
  ]});
  G.transform(face, {origin: [0, 0, 12.4]});
  face.explosion = [0, 0, lift * 4.2];

  const wheel = G.part('wheel', 'Click wheel · tea green', [0, 0, lift * 5.2]);
  G.lathe(wheel, [[0, 5.6], [0, whl.r], [1.2, whl.r], [2, whl.r - 1], [2, 6.2], [1.2, 5.6]], {axis: 'z', at: [0, whl.cy, 13.6], creaseAngle: 30});
  const btn = G.piece();
  G.lathe(btn, [[0, 0], [0, 4.8], [1.4, 4.8], [2.1, 4], [2.1, 0]], {axis: 'z', at: [0, whl.cy, 13.6], creaseAngle: 30});
  G.merge(wheel, btn);
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; G.line(wheel, [Math.cos(a) * 8.2, whl.cy + Math.sin(a) * 8.2, 15.62], [Math.cos(a) * 10.4, whl.cy + Math.sin(a) * 10.4, 15.62], 'detail'); }

  return TechnicalProjection.render([shell, battery, pcb, ano, disp, face, wheel], {...options, camera: {azimuth: -118, elevation: 30, roll: 0}});
};
