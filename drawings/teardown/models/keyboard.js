// 60% keyboard (Steven's modded Wooting): dark grey case, grey keycaps,
// white switches with pink stems. Generic 60% ANSI layout; dimensions are typical, not measured.
self.DrawingModels ??= {};
self.DrawingModels.keyboard = (parameters, options) => {
  const G = TechnicalGeometry;
  const U = 19.05;                       // one key unit
  const W = 15 * U, D = 5 * U;           // plate area: 285.75 x 95.25
  const CW = W + 9, CD = D + 9;          // case outer
  const rows = [
    [...Array(13).fill(1), 2],
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25]
  ];
  // key centers (x, y) with row 0 at the back (+y)
  const keys = [];
  rows.forEach((row, r) => {
    let x = -W / 2;
    for (const w of row) {
      keys.push({x: x + w * U / 2, y: D / 2 - (r + .5) * U, w});
      x += w * U;
    }
  });

  // ── case: walls + floor
  const lift = 38;
  const kcase = G.part('case', 'Case');
  G.extrude(kcase, G.roundedRectangle(CW, CD, 5), {depth: 20, holes: [G.roundedRectangle(W + 3, D + 3, 2)]});
  const floor = G.piece();
  G.box(floor, [-(W + 3.2) / 2, -(D + 3.2) / 2, 0], [(W + 3.2) / 2, (D + 3.2) / 2, 3]);
  G.merge(kcase, floor);
  // USB-C opening on the back wall
  G.polyline(kcase, [[-6, CD / 2 + .02, 7], [6, CD / 2 + .02, 7], [6, CD / 2 + .02, 10.5], [-6, CD / 2 + .02, 10.5]], {closed: true, role: 'detail'});

  // ── foam
  const foam = G.part('foam', 'Case foam', [0, 0, lift]);
  G.box(foam, [-W / 2, -D / 2, 3.3], [W / 2, D / 2, 6.5]);

  // ── PCB with controller and USB-C port
  const pcb = G.part('pcb', 'PCB', [0, 0, lift * 2]);
  G.box(pcb, [-W / 2, -D / 2, 8], [W / 2, D / 2, 9.6]);
  const chips = G.piece();
  G.box(chips, [-14, 18, 9.6], [-2, 30, 10.6]);
  G.box(chips, [4, 22, 9.6], [12, 28, 10.4]);
  G.box(chips, [-5, D / 2 - 7, 9.6], [5, D / 2 + .5, 12.8], {radius: 1.2});
  G.merge(pcb, chips);

  // ── plate with one cutout per switch
  const plate = G.part('plate', 'Switch plate', [0, 0, lift * 3]);
  const cut = 14;
  G.extrude(plate, G.roundedRectangle(W, D, 1.5), {depth: 1.5, holes: keys.map(k => G.roundedRectangle(cut, cut, .5, {center: [k.x, k.y]}))});
  G.transform(plate, {origin: [0, 0, 14]});
  plate.explosion = [0, 0, lift * 3];

  // ── switches (white housings) and their stems (pink)
  const sw = G.part('switches', 'Sticky Rice V2 switches');
  const stems = G.part('stems', 'Hot-pink stems');
  for (const k of keys) {
    const p = G.piece();
    G.box(p, [k.x - 7, k.y - 7, 10.6], [k.x + 7, k.y + 7, 15.5]);
    G.box(p, [k.x - 7.8, k.y - 7.8, 15.5], [k.x + 7.8, k.y + 7.8, 16.3]);
    G.loft(p, [G.roundedRing(15, 15, 1, {z: 16.3, center: [k.x, k.y]}), G.roundedRing(11, 11, 1, {z: 21.5, center: [k.x, k.y]})], {lines: 'ends'});
    G.merge(sw, p);
    const s = G.piece();
    G.box(s, [k.x - 2.2, k.y - .65, 21.5], [k.x + 2.2, k.y + .65, 25.5]);
    G.box(s, [k.x - .65, k.y - 2.2, 21.5], [k.x + .65, k.y + 2.2, 25.5]);
    G.merge(stems, s);
  }
  sw.explosion = [0, 0, lift * 4];
  stems.explosion = [0, 0, lift * 4];

  // ── keycaps (grey), sculpted as tapered lofts
  const caps = G.part('keycaps', 'Keycaps', [0, 0, lift * 5.4]);
  for (const k of keys) {
    const p = G.piece();
    const bw = k.w * U - 1.1, bd = U - 1.1, tw = bw - 5.2, td = bd - 4;
    G.loft(p, [
      G.roundedRing(bw, bd, 1.2, {z: 22, center: [k.x, k.y]}),
      G.roundedRing(tw, td, 2.2, {z: 30.5, center: [k.x, k.y - .6]})
    ], {lines: 'ends'});
    G.merge(caps, p);
  }

  return TechnicalProjection.render([kcase, foam, pcb, plate, sw, stems, caps], {...options, camera: {azimuth: -112, elevation: 28, roll: 0}});
};
