// Steven's portable hi-fi player: iPod-sized body, e-ink screen, Adafruit ANO click wheel,
// ESP32 module, I2S DAC, microSD, 3.5 mm out, USB-C, 1200 mAh cell. Layout is a concept;
// dimensions are estimated from the site mockup, not from the CAD.
self.DrawingModels ??= {};
self.DrawingModels.hifi = (parameters, options) => {
  const G = TechnicalGeometry;
  const W = 62, H = 104, R = 9;           // body plan
  const lift = 26;
  const scr = {w: 50, h: 38, cy: 26};     // display window
  const whl = {cy: -24, r: 17.5};         // click wheel

  const shell = G.part('shell', 'Rear shell');
  const ang = G.ringAngles(W, H, R);
  const ringAt = (w, h, r, z) => G.roundedRing(w, h, r, {z, angles: ang});
  // tray: outer wall up, over the rim, inner wall down, across the floor
  G.loft(shell, [ringAt(W - 3, H - 3, R - 1.5, 0), ringAt(W, H, R, 3), ringAt(W, H, R, 13), ringAt(W - 3.6, H - 3.6, R - 1.8, 13), ringAt(W - 3.6, H - 3.6, R - 1.8, 2.4)], {lines: 'none'});
  G.polyline(shell, ringAt(W, H, R, 13), {closed: true, role: 'outline'});
  G.polyline(shell, ringAt(W, H, R, 3), {closed: true, role: 'detail'});
  // ports on the bottom edge: USB-C and the 3.5 mm jack
  G.polyline(shell, [[-12, -H / 2 - .02, 5.6], [-3, -H / 2 - .02, 5.6], [-3, -H / 2 - .02, 8.8], [-12, -H / 2 - .02, 8.8]], {closed: true, role: 'detail'});
  G.circle(shell, [12, -H / 2 - .02, 7.2], 2.9, [0, -1, 0], {role: 'detail', segments: 48});

  const battery = G.part('battery', '1200 mAh battery', [0, 0, lift]);
  G.box(battery, [-24, -2, 3.2], [24, 36, 8.6], {radius: 2});

  const pcb = G.part('pcb', 'Main PCB', [0, 0, lift * 2]);
  G.extrude(pcb, G.roundedRectangle(W - 5, H - 5, R - 2.5), {depth: 1.6});
  const parts = G.piece();
  G.box(parts, [-9, 6, 1.6], [9, 31.5, 4.7], {radius: .4});              // ESP32 module
  G.box(parts, [-8.2, 25.5, 4.7], [8.2, 31, 4.75]);                      // antenna keep-out marking
  G.box(parts, [14, 10, 1.6], [20, 16, 2.6]);                            // I2S DAC
  G.box(parts, [-26, 12, 1.6], [-14, 23, 3.1], {radius: .3});            // microSD slot
  G.box(parts, [-12, -H / 2 + 3, 1.6], [-3, -H / 2 + 10, 4.8], {radius: 1.2});  // USB-C
  const jack = G.piece();
  G.lathe(jack, [[0, 0], [0, 3.1], [11, 3.1], [11, 0]], {segments: 48});
  G.transform(jack, {origin: [12, -H / 2 + 3, 4.4], xAxis: [0, 1, 0], yAxis: [-1, 0, 0], zAxis: [0, 0, 1]});
  G.merge(parts, jack);
  G.merge(pcb, parts);
  G.transform(pcb, {origin: [0, 0, 9.4]});
  pcb.explosion = [0, 0, lift * 2];

  const enc = G.part('encoder', 'ANO wheel encoder', [0, 0, lift * 3]);
  G.extrude(enc, G.roundedRectangle(36, 36, 3, {center: [0, whl.cy]}), {depth: 1.6});
  const encBody = G.piece();
  G.lathe(encBody, [[0, 0], [0, 15.5], [3.2, 15.5], [3.2, 0]], {axis: 'z', at: [0, whl.cy, 1.6]});
  G.merge(enc, encBody);
  G.transform(enc, {origin: [0, 0, 11.4]});
  enc.explosion = [0, 0, lift * 3];

  const eink = G.part('display', 'E-ink display', [0, 0, lift * 3]);
  G.box(eink, [-scr.w / 2 - 3, scr.cy - scr.h / 2 - 3, 13.2], [scr.w / 2 + 3, scr.cy + scr.h / 2 + 5, 14.4]);
  G.polyline(eink, [[-scr.w / 2, scr.cy - scr.h / 2, 14.42], [scr.w / 2, scr.cy - scr.h / 2, 14.42], [scr.w / 2, scr.cy + scr.h / 2, 14.42], [-scr.w / 2, scr.cy + scr.h / 2, 14.42]], {closed: true, role: 'detail'});

  const face = G.part('faceplate', 'Faceplate', [0, 0, lift * 4.2]);
  G.extrude(face, G.roundedRectangle(W, H, R), {depth: 1.8, holes: [
    G.roundedRectangle(scr.w, scr.h, 2.5, {center: [0, scr.cy]}),
    Array.from({length: 96}, (_, i) => [Math.cos(i * Math.PI / 48) * (whl.r + .6), whl.cy + Math.sin(i * Math.PI / 48) * (whl.r + .6)])
  ]});
  G.transform(face, {origin: [0, 0, 14.6]});
  face.explosion = [0, 0, lift * 4.2];

  const wheel = G.part('wheel', 'Click wheel', [0, 0, lift * 5.2]);
  G.lathe(wheel, [[0, 7.2], [0, whl.r], [1.4, whl.r], [2.2, whl.r - 1.2], [2.2, 7.8], [1.4, 7.2]], {axis: 'z', at: [0, whl.cy, 14.8], creaseAngle: 30});
  const btn = G.piece();
  G.lathe(btn, [[0, 0], [0, 6.4], [1.6, 6.4], [2.4, 5.4], [2.4, 0]], {axis: 'z', at: [0, whl.cy, 14.8], creaseAngle: 30});
  G.merge(wheel, btn);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; G.line(wheel, [Math.cos(a) * 11, whl.cy + Math.sin(a) * 11, 17.02], [Math.cos(a) * 13.4, whl.cy + Math.sin(a) * 13.4, 17.02], 'detail'); }

  return TechnicalProjection.render([shell, battery, pcb, enc, eink, face, wheel], {...options, camera: {azimuth: -116, elevation: 34, roll: 0}});
};
