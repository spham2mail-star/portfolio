// Endgame Gear XM2we, simplified: symmetrical 122 x 66 x 38.5 mm shell, split main buttons,
// two thumb-side buttons, wheel, PCB, battery and aftermarket Corepad skates.
// Shape is drawn from the published dimensions, not from Endgame Gear's CAD.
self.DrawingModels ??= {};
self.DrawingModels.mouse = (parameters, options) => {
  const G = TechnicalGeometry;
  const L = 122, W = 66, HT = 38.5, Z0 = 9;          // length, width, height, top of the bottom shell
  const X0 = -L / 2 + .6, X1 = L / 2 - .6;

  // half-width along the length (+x is the front): egg-like, a touch fuller at the back
  const w = x => {
    const t = Math.min(1, Math.abs(x) / (L / 2)), p = x < 0 ? 2.9 : 2.4;       // fuller at the back
    return (W / 2) * Math.pow(Math.max(0, 1 - t ** p), 1 / p) * (1 - .035 * Math.exp(-(((x - 14) / 16) ** 2)));
  };
  // hump along the length: peaks behind the middle, lower at the front where the buttons are
  const D = x => {
    const span = x > -14 ? 84 : 56;
    return Math.pow(Math.max(0, 1 - ((x + 14) / span) ** 2), .75);
  };
  const H = (x, y) => {
    const u = Math.min(1, Math.abs(y) / Math.max(w(x), .01));
    return Z0 + (HT - Z0) * D(x) * Math.pow(Math.max(0, 1 - u ** 2.2), .55);
  };
  const N = 28;                                        // points across each cross-section
  const across = (y0, y1, f) => Array.from({length: N}, (_, i) => { const y = y0 + (y1 - y0) * i / (N - 1); return [y, f(y)]; });

  const lift = 30;
  const parts = [];

  // ── skates (aftermarket Corepad): two large feet front and back, a ring round the sensor
  const skates = G.part('skates', 'Corepad skates · Aftermarket', [0, 0, -18]);
  const sk = G.piece();
  G.extrude(sk, G.roundedRectangle(13, 40, 6, {center: [45, 0]}), {depth: .8});
  G.extrude(sk, G.roundedRectangle(13, 44, 6, {center: [-47, 0]}), {depth: .8});
  G.extrude(sk, G.roundedRectangle(17, 17, 8, {center: [-4, 0]}), {depth: .8, holes: [G.roundedRectangle(10, 8, 2, {center: [-4, 0]})]});
  G.transform(sk, {origin: [0, 0, -.9]});
  G.merge(skates, sk);
  parts.push(skates);

  // ── bottom shell: a tray following the outline
  const outline = (inset = 0) => {
    const a = -L / 2 + .25, b = L / 2 - .25, k = (L / 2 - inset) / (L / 2), n = 60;
    const xsU = Array.from({length: n + 1}, (_, i) => a + (b - a) * (1 - Math.cos(Math.PI * i / n)) / 2);
    const yy = x => Math.max(.25, w(x) - inset * Math.min(1, w(x) / 6));
    return [...[...xsU].reverse().map(x => [x * k, yy(x)]), ...xsU.map(x => [x * k, -yy(x)])];
  };
  const base = G.part('base', 'Bottom shell · USB-C, 2.4 GHz', [0, 0, 0]);
  G.extrude(base, outline(.6), {depth: Z0, holes: [outline(2.4)]});
  const floor = G.piece();
  G.extrude(floor, outline(2), {depth: 1.8, holes: [G.roundedRectangle(10, 8, 2, {center: [-4, 0]})]});
  G.merge(base, floor);
  parts.push(base);

  // ── main PCB with the sensor, wireless chip, optical main switches and the wheel encoder
  const pcb = G.part('pcb', 'PCB · PixArt PAW3370, 19,000 CPI', [0, 0, lift]);
  G.extrude(pcb, G.roundedRectangle(92, 40, 4, {center: [4, 0]}), {depth: 1.4});
  const comp = G.piece();
  G.box(comp, [-10, -6, 1.4], [2, 6, 4.2], {radius: .6});        // optical sensor
  G.box(comp, [16, -11, 1.4], [24, -4, 3]);                      // 2.4 GHz SoC
  G.box(comp, [40, 6, 1.4], [48, 15, 6.8], {radius: .5});        // left main switch (Kailh GO optical)
  G.box(comp, [40, -15, 1.4], [48, -6, 6.8], {radius: .5});      // right main switch
  G.box(comp, [26, -5, 1.4], [33, 5, 8], {radius: .5});          // wheel encoder
  G.box(comp, [-44, -4.5, 1.4], [-37, 4.5, 4.4]);                // USB-C
  G.merge(pcb, comp);
  G.transform(pcb, {origin: [0, 0, 3]});
  parts.push(pcb);

  // ── battery
  const battery = G.part('battery', 'Battery · 410 mAh', [0, 0, lift * 1.9]);
  G.box(battery, [-40, -14, 11], [-10, 14, 17], {radius: 2.5});
  parts.push(battery);

  // ── top shell: the rear hump at full height; under the buttons it sits 2.2 mm lower
  const SEAM = 8, T = 2.2;
  const fd = (x, y) => { const u = Math.min(1, Math.abs(y) / Math.max(w(x), .01)); return Math.max(0, 1 - u ** 10) * Math.min(1, Math.max(0, (X1 - x) / 4)); };  // recess fades out at the rim
  const top = G.part('top', 'Top shell · 122 × 66 × 38.5 mm, 63 g', [0, 0, lift * 3.3]);
  const sectionAt = (x, drop) => {
    const hw = w(x) * .995;
    const upper = across(-hw, hw, y => H(x, y) - drop * fd(x, y));
    return [...upper.map(([y, z]) => [x, y, z]), [x, hw, Z0], [x, -hw, Z0]];
  };
  const xs = [];
  for (let i = 0; i <= 40; i++) xs.push(X0 + (X1 - X0) * i / 40);
  const rings = [];
  for (const x of xs) {
    if (x < SEAM) rings.push(sectionAt(x, 0));
    else { if (!rings.seamDone) { rings.push(sectionAt(SEAM, 0), sectionAt(SEAM, T)); rings.seamDone = true; } rings.push(sectionAt(x, T)); }
  }
  G.loft(top, rings, {lines: 'none'});
  G.polyline(top, outline(.6).map(([x, y]) => [x, y * .995, Z0]), {closed: true, role: 'outline'});
  parts.push(top);

  // ── main buttons: two panels on the front, split down the middle with a slot for the wheel
  const gap = x => 1.4 + 3.6 * Math.exp(-(((x - 33) / 11) ** 4));
  const buttons = G.part('buttons', 'Main buttons · Kailh GO optical', [0, 0, lift * 4.3]);
  for (const side of [-1, 1]) {
    const brings = [];
    for (let i = 0; i <= 30; i++) {
      const x = SEAM + .5 + (X1 - 1.2 - SEAM - .5) * i / 30;
      const hw = w(x) * .985, yIn = Math.min(gap(x), hw - 1);
      const upper = across(yIn, hw, y => H(x, y)).map(([y, z]) => [x, side * y, z]);
      const lower = [...upper].reverse().map(([px, py, pz]) => [px, py, pz - T * Math.max(.08, fd(px, py))]);
      brings.push([...upper, ...lower]);
    }
    G.loft(buttons, brings, {lines: 'ends'});
  }
  parts.push(buttons);

  // ── scroll wheel, poking up through the slot
  const wx = 33, wr = 11, wz = H(wx, 0) - wr + 3.2;
  const wheel = G.part('wheel', 'Scroll wheel · TTC silver encoder', [0, 0, lift * 5.4]);
  G.lathe(wheel, [[-3.4, 0], [-3.4, wr - 1], [-2.6, wr], [2.6, wr], [3.4, wr - 1], [3.4, 0]], {axis: 'y', at: [wx, 0, wz]});
  for (let k = -2; k <= 2; k++) G.polyline(wheel, Array.from({length: 25}, (_, i) => { const a = Math.PI * i / 24; return [wx + wr * Math.cos(a), k * 1.2, wz + wr * Math.sin(a)]; }), {role: 'texture'});
  parts.push(wheel);

  // ── two side buttons on the thumb side (+y), sitting on the shell wall
  const wallY = (x, z) => { let lo = 0, hi = w(x) * .995; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (H(x, m) > z) lo = m; else hi = m; } return lo; };
  const side = G.part('side', 'Side buttons · Kailh GM 2.0', [0, 30, lift * 3.3]);
  for (const [xa, xb] of [[-6, 11], [13, 29]]) {
    const srings = [];
    for (let i = 0; i <= 18; i++) {
      const x = xa + (xb - xa) * i / 18, k = Math.sin(Math.PI * i / 18) ** .3;   // rounded ends
      const zc = 18.5, hh = 2.5 * k + .25, yb = wallY(x, zc - hh) + .25, yt = wallY(x, zc + hh) + .25, out = 1.1 * k + .15;
      srings.push([[x, yb, zc - hh], [x, yb + out, zc - hh * .7], [x, (yb + yt) / 2 + out * 1.1, zc], [x, yt + out, zc + hh * .7], [x, yt, zc + hh]]);
    }
    G.loft(side, srings, {lines: 'none'});
  }
  parts.push(side);

  return TechnicalProjection.render(parts, {...options, camera: {azimuth: 45, elevation: 26, roll: 0}});
};
