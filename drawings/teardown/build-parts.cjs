#!/usr/bin/env node
// Renders each part of each teardown drawing on its own, at one shared paper mapping, and writes
// img/teardown/<id>.json for the site's tap-to-expand viewer. The browser then slides the parts
// along their explosion vectors, so the animation needs one render per part instead of one per frame.
//   node drawings/teardown/build-parts.cjs [drawing-id ...]
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const here = __dirname, assets = path.resolve(here, '../../tools/teardown/assets');
const config = JSON.parse(fs.readFileSync(path.join(here, 'drawing.json'), 'utf8'));
const out = path.resolve(here, '../../img/teardown');
fs.mkdirSync(out, {recursive: true});

const context = {console, structuredClone};
context.self = context;
vm.createContext(context);
for (const f of ['sheet.js', 'geometry.js', 'projection.js']) vm.runInContext(fs.readFileSync(path.join(assets, f), 'utf8'), context, {filename: f});
for (const f of config.modelScripts) vm.runInContext(fs.readFileSync(path.join(here, f), 'utf8'), context, {filename: f});

const P = context.TechnicalProjection;
const realRender = P.render;
// Shorter numbers: two decimals of a millimetre is far below a screen pixel.
const trim = m => m.replace(/(\d+\.\d\d)\d+/g, '$1');

const only = process.argv.slice(2);
for (const d of config.drawings) {
  if (only.length && !only.includes(d.id)) continue;
  const t0 = Date.now();
  let captured;
  P.render = (parts, options) => (captured = {parts, options}, {markup: ''});
  const defaults = Object.fromEntries(d.parameters.map(p => [p.key, p.default]));
  context.DrawingModels[d.id](defaults, {explosion: 1, fitExplosion: 1, isolated: null, fill: false, annotate: false});
  P.render = realRender;
  const {parts, options} = captured;
  const {camera, trails = []} = options;
  const sample = d.sample ?? .06;

  // One paper mapping that fits the exploded, labelled drawing.
  const full = realRender(parts, {camera, explosion: 1, fitExplosion: 1, annotate: true, labels: true, sample});
  const frame = {scale: full.scale, offset: full.offset};
  const labels = (full.markup.match(/<g data-annotations[^>]*>[\s\S]*<\/g>$/) || [''])[0];
  const cam = P.createCamera(camera);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  let items = parts.map(part => {
    const r = realRender(parts, {camera, explosion: 0, isolated: part.id, fill: true, frame, sample});
    const e = part.explosion || [0, 0, 0];
    const pe = cam.project(e);
    const n = part.vertices.length || 1;
    const c = part.vertices.reduce((s, v) => [s[0] + v[0] / n, s[1] + v[1] / n, s[2] + v[2] / n], [0, 0, 0]);
    return {
      id: part.id, name: part.name,
      dx: +(pe[0] * frame.scale).toFixed(2), dy: +(pe[1] * frame.scale).toFixed(2),
      depth: +dot([c[0] + e[0], c[1] + e[1], c[2] + e[2]], cam.direction).toFixed(3),
      markup: trim(r.markup)
    };
  }).sort((a, b) => a.depth - b.depth);   // far to near: nearer parts paint over farther ones
  // A drawing can fix the paint order instead, so a shell covers what sits inside it when assembled.
  if (d.order) {
    const rank = id => { const i = d.order.indexOf(id); return i < 0 ? d.order.length : i; };
    items.sort((a, b) => rank(a.id) - rank(b.id) || a.depth - b.depth);
  }

  const data = {id: d.id, title: d.title, description: d.description, width: 420, height: 297,
    colors: d.colors || {}, parts: items, labels: trim(labels)};
  // paint order while assembled, when it differs (inner parts first so the shell hides them)
  if (d.orderAssembled) data.assembled = [...items].sort((a, b) => {
    const r = id => { const i = d.orderAssembled.indexOf(id); return i < 0 ? 99 : i; };
    return r(a.id) - r(b.id);
  }).map(p => p.id);
  const file = path.join(out, d.id + '.json');
  fs.writeFileSync(file, JSON.stringify(data));
  console.log(`${d.id}: ${items.length} parts, ${(fs.statSync(file).size / 1024).toFixed(0)} KB, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}
