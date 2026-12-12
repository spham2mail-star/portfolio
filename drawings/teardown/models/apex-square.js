// APEX production unit (Fig. 3 photo, img/apex-internals.jpg, plus Steven's description):
// orange top shell holding the main board (screwed in, Raspberry Pi CM4 on a carrier),
// four side microphone units, each seated over a foam insert in a wall slot and wired to the
// board by a ribbon cable (connectors A–D), and a black base holding a 3 × AA battery pack.
// Drawn upside down, as it is assembled on the bench: the base closes the shell from above.
// Dimensions estimated from the photo.
self.DrawingModels ??= {};
self.DrawingModels['apex-square'] = (parameters, options) => {
  const G = TechnicalGeometry;
  const S = 104, R = 10, W = 2.6, lift = 24;
  const camera = {azimuth: -126, elevation: 32, roll: 0};
  const az = camera.azimuth * Math.PI / 180, right = [-Math.sin(az), Math.cos(az), 0];
  const ang = G.ringAngles(S, S, R);
  const ring = (s, r, z) => G.roundedRing(s, s, r, {z, angles: ang});

  // ── top shell, opening up: closed face at z 0, walls to z 34
  const shell = G.part('shell', 'Top shell');
  G.loft(shell, [ring(S - 2 * W, R - W, 2.4), ring(S - 2 * W, R - W, 34), ring(S, R, 34), ring(S, R, 0), ring(S - 2, R - 1, 0)], {lines: 'none'});
  G.polyline(shell, ring(S, R, 34), {closed: true, role: 'outline'});
  G.polyline(shell, ring(S - 2 * W, R - W, 34), {closed: true, role: 'edge'});
  const fittings = G.piece();
  for (const [x, y] of [[-34, -34], [34, -34], [34, 34], [-34, 34]]) G.lathe(fittings, [[0, 2], [0, 4.6], [12, 4.6], [12, 2]], {axis: 'z', at: [x, y, 2.2], segments: 40});
  const half = S / 2 - W;
  for (const k of [0, 1, 2, 3]) {
    const t = k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
    // slot ribs either side of each mic position
    for (const o of [-15, 15]) {
      const x = c * (half - 3) - s * o, y = s * (half - 3) + c * o;
      G.box(fittings, [x - 1.5, y - 1.5, 2.2], [x + 1.5, y + 1.5, 26]);
    }
    // snap tabs along the rim
    for (const o of [-34, 34]) {
      const x = c * (half - 1.2) - s * o, y = s * (half - 1.2) + c * o;
      G.box(fittings, [x - 2.4, y - 2.4, 26], [x + 2.4, y + 2.4, 34]);
    }
    // microphone port through the wall
    G.circle(shell, [c * (S / 2 + .02), s * (S / 2 + .02), 14], 2.4, [c, s, 0], {role: 'edge', segments: 48});
  }
  G.merge(shell, fittings);

  // ── side microphone stacks: a foam insert first, then the mic board, both dropped into the slot
  const foams = G.part('foam', 'Foam inserts', [0, 0, lift * 1.4]);
  const mics = G.part('mics', 'Microphone units', [0, 0, lift * 2.4]);
  const cables = G.part('cables', 'Ribbon cables', [0, 0, lift * 2.4]);
  for (const k of [0, 1, 2, 3]) {
    const t = k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
    // local x along the wall, local y pointing out through the wall
    const place = (p, d) => G.transform(p, {origin: [c * d, s * d, 0], xAxis: [s, -c, 0], yAxis: [c, s, 0], zAxis: [0, 0, 1]});
    const f = G.piece(); G.box(f, [-12, -2, 3], [12, 2, 24], {radius: 1}); place(f, half - 2.2); G.merge(foams, f);
    const m = G.piece();
    G.box(m, [-12, -.8, 4], [12, .8, 25]);                                                    // mic board
    G.lathe(m, [[0, 0], [0, 3.2], [2.2, 3.2], [2.2, 0]], {axis: 'y', at: [0, .8, 14], segments: 40});  // capsule toward the wall
    G.box(m, [-5, -2.6, 20], [5, -.8, 23.5]);                                                 // FFC connector
    place(m, half - 5.4); G.merge(mics, m);
    const r = G.piece(); G.box(r, [-3.5, -16, 23.6], [3.5, -2.6, 24.1]);                       // ribbon toward the board
    place(r, half - 5.4); G.merge(cables, r);
  }

  // ── main board, screwed to the shell's bosses
  const board = G.part('board', 'Main board (CM4 carrier)');
  const hole = (x, y) => Array.from({length: 24}, (_, i) => [x + 1.7 * Math.cos(i * Math.PI / 12), y + 1.7 * Math.sin(i * Math.PI / 12)]);
  G.extrude(board, G.roundedRectangle(80, 80, 4), {depth: 1.6, holes: [[-34, -34], [34, -34], [34, 34], [-34, 34]].map(([x, y]) => hole(x, y))});
  const cm = G.piece();
  G.box(cm, [-20, -27, 1.6], [20, 27, 3.8], {radius: .8});                                     // Raspberry Pi CM4
  G.box(cm, [-7, -4, 3.8], [7, 10, 5]);                                                        // SoC
  G.box(cm, [9, 2, 3.8], [17, 12, 4.6]); G.box(cm, [-17, -18, 3.8], [-6, -8, 4.6]);            // RAM, eMMC
  G.box(cm, [6, 14, 3.8], [16, 22, 4.4]);                                                      // shielded radio
  for (const [x, y] of [[-16, -23], [16, -23], [16, 23], [-16, 23]]) G.lathe(cm, [[0, 0], [0, 2.2], [1.6, 2.2], [1.6, 0]], {axis: 'z', at: [x, y, 3.8], segments: 32});
  for (const k of [0, 1, 2, 3]) {                                                              // ribbon connectors A–D
    const t = k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t), x = c * 34, y = s * 34;
    const hx = Math.abs(c) > .5 ? 2.5 : 6, hy = Math.abs(c) > .5 ? 6 : 2.5;
    G.box(cm, [x - hx, y - hy, 1.6], [x + hx, y + hy, 3.4]);
  }
  G.lathe(cm, [[0, 0], [0, 4.5], [1.5, 4.5], [1.5, 0]], {axis: 'z', at: [10, -30, 1.6], segments: 40});
  G.box(cm, [26, 28, 1.6], [32, 32, 4.2]);                                                     // battery lead connector
  G.merge(board, cm);
  G.transform(board, {origin: [0, 0, 6.8]});
  board.explosion = [0, 0, lift * 3.5];

  const screws = G.part('screws', 'Board screws');
  for (const [x, y] of [[-34, -34], [34, -34], [34, 34], [-34, 34]]) {
    const sc = G.piece();
    G.screw(sc, {length: 8, radius: 1.4, headRadius: 2.8, headHeight: 1.6});
    G.transform(sc, {origin: [x, y, .6], xAxis: [0, 0, 1], yAxis: [0, 1, 0], zAxis: [-1, 0, 0]});
    G.merge(screws, sc);
  }
  screws.explosion = [0, 0, lift * 4.6];

  // ── base holding the 3 × AA pack. Assembled it closes the shell (flipped onto its rim);
  // exploded, the bracket, pack and base lift straight up above the board.
  const flip = {origin: [0, 0, 45.2], xAxis: [1, 0, 0], yAxis: [0, -1, 0], zAxis: [0, 0, -1]};
  const aside = k => [right[0] * 150, right[1] * 150, lift * k];
  const base = G.part('base', 'Base');
  G.loft(base, [ring(S - 2 * W, R - W, 2.4), ring(S - 2 * W, R - W, 11), ring(S, R, 11), ring(S, R, 0), ring(S - 2, R - 1, 0)], {lines: 'none'});
  G.polyline(base, ring(S, R, 11), {closed: true, role: 'outline'});
  const grid = G.piece();
  for (const u of [-26, 0, 26]) { G.box(grid, [u - .8, -46, 2.4], [u + .8, 46, 7]); G.box(grid, [-46, u - .8, 2.4], [46, u + .8, 7]); }
  G.box(grid, [30, 30, 2.4], [42, 42, 9]);
  G.merge(base, grid);
  G.transform(base, flip);
  base.explosion = [0, 0, lift * 8.6];

  const pack = G.part('battery', '3 × AA battery pack');
  for (const y of [-14.6, 0, 14.6]) {
    const cell = G.piece();
    G.lathe(cell, [[0, 0], [0, 7.25], [50, 7.25], [50, 0]], {segments: 72});
    G.transform(cell, {origin: [-27, y, 14.5]});
    G.merge(pack, cell);
  }
  G.box(pack, [-28.5, -22.2, 7.2], [-26.5, 22.2, 21.8]);
  G.box(pack, [23.5, -22.2, 7.2], [25.5, 22.2, 21.8]);
  G.transform(pack, flip);
  pack.explosion = [0, 0, lift * 6.3];

  const strap = G.part('bracket', 'Battery bracket');
  G.box(strap, [-6, -24, 22.2], [6, 24, 23.4]);
  G.box(strap, [-6, 22.4, 7], [6, 24, 23.4]);
  G.box(strap, [-6, -24, 7], [6, -22.4, 23.4]);
  G.transform(strap, flip);
  strap.explosion = [0, 0, lift * 5.5];

  return TechnicalProjection.render([shell, foams, mics, cables, board, screws, base, pack, strap], {...options, camera});
};
