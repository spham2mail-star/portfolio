// APEX engine-sound diagnostic module (the production unit Steven built at Tresca).
// Construction follows the exploded render on the site (img/apex-next-exploded.webp):
// chamfered-octagon cover with side bumpers, main PCB with a daughter module, perimeter gasket,
// ribbed base with brass-insert bosses and four screws from below. Dimensions are estimated.
self.DrawingModels ??= {};
self.DrawingModels.apex = (parameters, options) => {
  const G = TechnicalGeometry;
  const S = 112, C = 24;                          // square side, corner chamfer
  const oct = (s, c, z = 0) => {
    const h = s / 2, k = h - c;
    return [[h, -k, z], [h, k, z], [k, h, z], [-k, h, z], [-h, k, z], [-h, -k, z], [-k, -h, z], [k, -h, z]];
  };
  const flat = r => r.map(([x, y]) => [x, y]);
  const lift = 34;
  const bosses = [[-34, -34], [34, -34], [34, 34], [-34, 34]].map(([x, y]) => [x * 1.02, y * .98]);

  // ── base: frame, floor, cross ribs, bosses
  const base = G.part('base', 'Base');
  G.extrude(base, flat(oct(S, C)), {depth: 11, holes: [flat(oct(S - 6, C - 1.3))]});
  const floor = G.piece();
  G.extrude(floor, flat(oct(S - 5.8, C - 1.2)), {depth: 2.2});
  G.merge(base, floor);
  const ribs = G.piece();
  G.box(ribs, [-52, -1, 2.2], [52, 1, 8]);
  G.box(ribs, [-1, -52, 2.2], [1, 52, 8]);
  for (const [x, y] of bosses) {
    G.lathe(ribs, [[0, 2.2], [0, 5], [8.2, 5], [8.2, 2.2]], {axis: 'z', at: [x, y, 2], segments: 48});
  }
  G.merge(base, ribs);
  for (const [x, y] of bosses) G.circle(base, [x, y, 10.22], 2.2, [0, 0, 1], {role: 'detail', segments: 48});
  // side bumper bands on two faces
  for (const sd of [-1, 1]) G.box(base, [sd > 0 ? S / 2 - .2 : -S / 2 - 1.8, -28, 3], [sd > 0 ? S / 2 + 1.8 : -S / 2 + .2, 28, 10]);

  // ── gasket: a thin loop just inside the wall
  const gasket = G.part('gasket', 'Gasket', [0, 0, lift * .9]);
  const gpath = oct(S - 3.2, C - .7, 11.4);
  G.sweep(gasket, [...gpath, gpath[0]], Array.from({length: 8}, (_, i) => [.7 * Math.cos(i * Math.PI / 4), .7 * Math.sin(i * Math.PI / 4)]), {lines: 'none'});

  // ── main PCB with the daughter module, connectors and USB-C
  const pcb = G.part('pcb', 'Main PCB', [0, 0, lift * 1.9]);
  G.extrude(pcb, G.roundedRectangle(78, 64, 3, {center: [-4, 2]}), {depth: 1.6, holes: bosses.slice(0, 0)});
  const comp = G.piece();
  G.box(comp, [-18, -12, 1.6], [24, 24, 4.2], {radius: 1});          // daughter module
  G.box(comp, [-6, 2, 4.2], [6, 14, 5.6]);                            // module processor
  G.box(comp, [10, 6, 4.2], [18, 14, 5]);
  G.lathe(comp, [[0, 0], [0, 2.4], [5, 2.4], [5, 4.2], [6.2, 4.2], [6.2, 0]], {axis: 'z', at: [3, 18, 4.2], segments: 48});  // shield screw
  G.box(comp, [-44, -30, 1.6], [-34, -22, 5], {radius: 1.4});        // USB-C
  G.box(comp, [16, 28, 1.6], [34, 33, 7]);                            // JST connectors
  G.box(comp, [-44, 6, 1.6], [-40, 18, 10]);                          // pin header
  G.merge(pcb, comp);
  G.transform(pcb, {origin: [0, 0, 8.4]});
  pcb.explosion = [0, 0, lift * 1.9];

  // ── cover: chamfered octagon with a bevelled top, side bumpers and the X mark
  const cover = G.part('cover', 'Cover', [0, 0, lift * 3.1]);
  G.loft(cover, [oct(S, C, 11.6), oct(S, C, 26), oct(S - 22, C - 6, 33)], {lines: 'all'});
  for (const sd of [-1, 1]) {
    const x0 = sd > 0 ? S / 2 - .3 : -S / 2 - 2.4, x1 = sd > 0 ? S / 2 + 2.4 : -S / 2 + .3;
    G.box(cover, [x0, -30, 13], [x1, 30, 25], {radius: 1.2});
    G.polyline(cover, [[sd * (S / 2 + 2.42), -16, 17.5], [sd * (S / 2 + 2.42), 16, 17.5], [sd * (S / 2 + 2.42), 16, 20.5], [sd * (S / 2 + 2.42), -16, 20.5]], {closed: true, role: 'detail'});
  }
  for (const [a, b] of [[[-12, -12], [12, 12]], [[-12, 12], [12, -12]]]) G.line(cover, [a[0], a[1], 33.02], [b[0], b[1], 33.02], 'edge');
  // vent dots on the front chamfer
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) G.circle(cover, [i * 2.6 + 2, -S / 2 - .05, 15 + j * 2.6], .55, [0, -1, 0], {role: 'texture', segments: 16});

  // ── four screws from below, coaxial with the bosses
  const screws = G.part('screws', 'M3 screws');
  for (const [x, y] of bosses) {
    const sc = G.piece();
    G.screw(sc, {length: 14, radius: 1.5, headRadius: 2.8, headHeight: 2});
    G.transform(sc, {origin: [x, y, -2], xAxis: [0, 0, 1], yAxis: [0, 1, 0], zAxis: [-1, 0, 0]});
    G.merge(screws, sc);
  }
  screws.explosion = [0, 0, -lift * .9];

  return TechnicalProjection.render([screws, base, gasket, pcb, cover], {...options, camera: {azimuth: -122, elevation: 30, roll: 0}});
};
