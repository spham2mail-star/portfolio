/* Hi-fi player, interactive 3D.
   Shells and thumb cap are the real case CAD (img/hifi/case.json, case v3, 60 x 130 x 29 mm).
   Boards are built from the measured outlines in the same CAD. The screen plays the real UI recording.
   Units are millimetres. x across the face, y along the length (USB-C end up), z toward the screen.
   Mount: <div data-hifi3d></div>, then Hifi3D.mount(el). Studio mode (for renders): data-studio. */
(function () {
  'use strict';
  const ROOT = (document.currentScript && document.currentScript.src.replace(/js\/hifi3d\.js.*$/, '')) || '';
  const Y = y => y - 65;   // board outlines are given in case-CAD y (0..130); centre them

  // colour, roughness, metalness
  const MAT = {
    pla: [0x1a1a1c, .62, 0], cap: [0x1f2023, .5, 0], glass: [0x050607, .12, .1], tftpcb: [0x2a4776, .55, 0],
    pcb: [0x141518, .5, 0], perf: [0x55603f, .7, 0], purple: [0x47326b, .5, 0], blue: [0x2b4a74, .5, 0],
    steel: [0xc9ccd2, .28, .9], black: [0x101012, .45, 0], foil: [0xbfc2c8, .38, .7], brass: [0xc8a25a, .35, .9],
    chip: [0x18181a, .35, 0], label: [0x6f6b62, .85, 0], copper: [0xb87333, .4, .8]
  };

  // Each part: id, name, spec, explode distance (mm along z), and its primitives.
  // b: box [x0,y0,z0,x1,y1,z1,mat]   c: cylinder [axis,x,y,z,radius,length,mat]
  const PARTS = [
    {id: 'back', name: 'Back shell', spec: 'Black PLA, snap-fit, ribs locate every module', ex: -118, mesh: 'back', mat: 'pla'},
    {id: 'battery', name: 'LiPo cell', spec: '3.7 V · 1200 mAh', ex: -88, b: [[-25, 5, 2, 25, 39, 8, 'foil'], [-21, 9, 8, 21, 35, 8.05, 'label']]},
    {id: 'tp4056', name: 'TP4056 charger', spec: 'USB-C charging for the LiPo', ex: -64, b: [[-23, 2.3, 8.3, -6, 28.3, 9.3, 'blue'], [-19, 2.3, 9.3, -10, 9.6, 12.5, 'steel'], [-17.5, 14, 9.3, -11.5, 19, 10.8, 'chip']]},
    {id: 'sd', name: 'microSD module', spec: 'FAT32 card · 24 songs today', ex: -64, b: [[-4, 2.3, 8.3, 20, 52.3, 9.9, 'blue'], [1, 2.3, 9.9, 15, 17.5, 12.8, 'steel'], [3, 30, 9.9, 13, 36, 11.4, 'chip']]},
    {id: 'mt3608', name: 'MT3608 boost', spec: 'LiPo up to a steady 5 V rail', ex: -64, b: [[-22.3, 69.5, 2, -5.3, 106.5, 3.2, 'blue'], [-19, 78, 3.2, -9, 86, 7.2, 'chip'], [-17.5, 92, 3.2, -10.5, 99, 8, 'blue']], c: [['z', -14, 95.5, 8, 1.3, .5, 'brass']]},
    {id: 'switch', name: 'Slide switch', spec: 'Hard power cut on the right edge', ex: -64, b: [[24, 17.6, 11, 28, 26.4, 15, 'black'], [28, 21.2, 12.2, 32, 22.8, 13.8, 'black']]},
    {id: 'board', name: 'ESP32 dev board', spec: 'Dual-core 240 MHz · decodes MP3, drives I²S', ex: -40, b: [[-24.3, 75.5, 10.6, 4.7, 127, 12.2, 'pcb'], [-18.3, 88, 9, -.3, 106, 10.6, 'steel'], [-23.3, 78, 12.2, -20.8, 124, 14.6, 'black'], [1.2, 78, 12.2, 3.7, 124, 14.6, 'black'], [-13, 109, 12.2, -7, 115, 13.3, 'chip'], [-14.3, 120, 9.1, -5.3, 127.5, 12.3, 'steel']]},
    {id: 'dac', name: 'PCM5102A DAC', spec: '32-bit · up to 384 kHz · 112 dB SNR', ex: -22, b: [[6, 91.7, 12.3, 23.5, 123.7, 13.9, 'purple'], [11, 108, 11.2, 17, 114.5, 12.3, 'chip'], [7.5, 117, 13.9, 22, 119.5, 16.4, 'black']]},
    {id: 'jack', name: '3.5 mm headphone out', spec: 'Line from the DAC, straight to IEMs', ex: -22, b: [[11.5, 92.5, 7.3, 24.5, 98.5, 12.3, 'black']], c: [['x', 24.5, 95.5, 9.8, 3, 2, 'black']]},
    {id: 'perfboard', name: 'Perfboard', spec: 'Hand-wired carrier for every module', ex: 18, b: [[-25, 55.5, 16.4, 25, 125.5, 18, 'perf']]},
    {id: 'joystick', name: '5-way joystick', spec: 'Clickable · navigates the whole UI', ex: 38, b: [[-19, 21, 13.7, 19, 46, 15.3, 'pcb'], [-6.5, 27, 15.3, 6.5, 40, 21.7, 'steel']], c: [['z', 0, 33.5, 21.7, 1.6, 7.6, 'black']]},
    {id: 'tft', name: '2.0" IPS display', spec: '240 × 320 colour TFT', ex: 62, b: [[-19, 64, 23, 19, 125, 24.6, 'tftpcb'], [-17.5, 68.5, 24.6, 17.5, 117, 27, 'glass']], screen: [-15.3, 71.5, 15.3, 112.3, 27.03]},
    {id: 'front', name: 'Front shell', spec: 'Black PLA · 60 × 130 × 29 mm closed', ex: 104, mesh: 'front', mat: 'pla'},
    {id: 'cap', name: 'Thumb cap', spec: '18 mm, concave', ex: 136, mesh: 'cap', mat: 'cap'}
  ];

  const loaded = {};
  const load = src => loaded[src] || (loaded[src] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = /^https?:/.test(src) ? src : ROOT + src; s.onload = res; s.onerror = rej; document.head.append(s);
  }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // smooth normals across gentle curves, hard edges where faces meet at more than `angle` degrees
  function creaseNormals(geo, angle) {
    const T = THREE, pos = geo.attributes.position, idx = geo.index.array, cos = Math.cos(angle * Math.PI / 180);
    const nt = idx.length / 3, fn = new Float32Array(nt * 3), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    const byVert = Array.from({length: pos.count}, () => []);
    for (let t = 0; t < nt; t++) {
      a.fromBufferAttribute(pos, idx[t * 3]); b.fromBufferAttribute(pos, idx[t * 3 + 1]); c.fromBufferAttribute(pos, idx[t * 3 + 2]);
      c.sub(b); b.sub(a); c.cross(b).normalize().negate();
      fn[t * 3] = c.x; fn[t * 3 + 1] = c.y; fn[t * 3 + 2] = c.z;
      for (let k = 0; k < 3; k++) byVert[idx[t * 3 + k]].push(t);
    }
    const out = new Float32Array(nt * 9), P = new Float32Array(nt * 9);
    for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
      const v = idx[t * 3 + k]; let x = 0, y = 0, z = 0;
      for (const u of byVert[v]) {
        const d = fn[t * 3] * fn[u * 3] + fn[t * 3 + 1] * fn[u * 3 + 1] + fn[t * 3 + 2] * fn[u * 3 + 2];
        if (d >= cos) { x += fn[u * 3]; y += fn[u * 3 + 1]; z += fn[u * 3 + 2]; }
      }
      const l = Math.hypot(x, y, z) || 1, o = t * 9 + k * 3;
      out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l;
      P[o] = pos.getX(v); P[o + 1] = pos.getY(v); P[o + 2] = pos.getZ(v);
    }
    geo.setIndex(null);
    geo.setAttribute('position', new T.BufferAttribute(P, 3));
    geo.setAttribute('normal', new T.BufferAttribute(out, 3));
  }

  async function mount(el) {
    if (el._hifi) return el._hifi;
    const studio = 'studio' in el.dataset;
    const [libThree, libOrbit] = window.HIFI3D_LIBS || ['js/vendor/three.min.js', 'js/vendor/OrbitControls.js'];
    await load(libThree);
    await load(libOrbit);
    const caseData = await fetch(ROOT + 'img/hifi/case.json').then(r => r.json());
    const T = THREE;

    const R = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: studio});
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R.outputEncoding = T.sRGBEncoding;
    R.toneMapping = T.ACESFilmicToneMapping;
    R.toneMappingExposure = 1.2;
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFSoftShadowMap;
    const stage = el.querySelector('.h3-stage') || el;
    stage.prepend(R.domElement);

    const S = new T.Scene();
    const C = new T.PerspectiveCamera(26, 1, 5, 4000);
    const rig = new T.Group(); S.add(rig);                    // the device; rotated as one in studio shots
    const dev = new T.Group(); dev.position.set(0, 0, -14.5); rig.add(dev);

    // studio light: soft key from upper left, cool fill, warm rim, leaf-green kicker from behind
    S.add(new T.HemisphereLight(0xf3ebda, 0x0d1a13, .55));
    const key = new T.DirectionalLight(0xfff6e8, 1.25); key.position.set(-160, 220, 260); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -160, right: 160, top: 220, bottom: -220, near: 10, far: 900}); key.shadow.bias = -.0004; key.shadow.radius = 4;
    S.add(key);
    const fill = new T.DirectionalLight(0xdfe8ff, .35); fill.position.set(220, -40, 160); S.add(fill);
    const rim = new T.DirectionalLight(0xffe3b8, 1.4); rim.position.set(180, 160, -220); S.add(rim);
    const kick = new T.DirectionalLight(0xafc77a, .55); kick.position.set(-200, -60, -200); S.add(kick);

    // a soft contact shadow under the device (only in studio shots, where it stands on a surface)
    const mats = {};
    const mat = k => mats[k] || (mats[k] = new T.MeshStandardMaterial({color: new T.Color(MAT[k][0]).convertSRGBToLinear(), roughness: MAT[k][1], metalness: MAT[k][2]}));

    // screen: the real UI recording
    const video = document.createElement('video');
    Object.assign(video, {muted: true, loop: true, playsInline: true, preload: 'auto', crossOrigin: 'anonymous'});
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.src = ROOT + 'img/hifi/ui.mp4';
    const vtex = new T.VideoTexture(video); vtex.encoding = T.sRGBEncoding; vtex.minFilter = T.LinearFilter;
    const screenMat = new T.MeshBasicMaterial({map: vtex, toneMapped: false, transparent: true});

    const groups = {}, pickable = [];
    for (const p of PARTS) {
      const g = new T.Group(); g.userData = p; dev.add(g); groups[p.id] = g;
      if (p.mesh) {
        const d = caseData.parts[p.mesh], q = caseData.q;
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.Float32BufferAttribute(d.v.map(n => n * q), 3));
        geo.setIndex(d.t);
        creaseNormals(geo, 30);
        const m = new T.Mesh(geo, mat(p.mat)); m.castShadow = m.receiveShadow = true; g.add(m);
      }
      for (const [x0, y0, z0, x1, y1, z1, k] of p.b || []) {
        const m = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(k));
        m.position.set((x0 + x1) / 2, Y((y0 + y1) / 2), (z0 + z1) / 2); m.castShadow = m.receiveShadow = true; g.add(m);
      }
      for (const [ax, x, y, z, r, len, k] of p.c || []) {
        const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 40), mat(k));
        if (ax === 'z') { m.rotation.x = Math.PI / 2; m.position.set(x, Y(y), z + len / 2); }
        else { m.rotation.z = Math.PI / 2; m.position.set(x + len / 2, Y(y), z); }
        m.castShadow = true; g.add(m);
      }
      if (p.screen) {
        const [x0, y0, x1, y1, z] = p.screen;
        const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), screenMat);
        m.position.set((x0 + x1) / 2, Y((y0 + y1) / 2), z); g.add(m);
      }
      g.traverse(o => { if (o.isMesh) { o.userData.part = p.id; if (o.material !== screenMat && !o.isInstancedMesh) o.material = o.material.clone(); pickable.push(o); } });
    }
    // perfboard holes: a single instanced field, cheap
    {
      const n = [], hole = new T.CircleGeometry(.42, 8), hm = new T.MeshBasicMaterial({color: 0x2a2015});
      for (let x = -23.7; x < 24; x += 2.54) for (let y = 57; y < 124.5; y += 2.54) n.push([x, Y(y)]);
      const inst = new T.InstancedMesh(hole, hm, n.length), o = new T.Object3D();
      n.forEach(([x, y], i) => { o.position.set(x, y, 18.02); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
      groups.perfboard.add(inst);
    }

    // ground for studio shadows
    const ground = new T.Mesh(new T.PlaneGeometry(2000, 2000), new T.ShadowMaterial({opacity: .32}));
    ground.receiveShadow = true; ground.visible = false; S.add(ground);

    // controls
    const O = new T.OrbitControls(C, R.domElement);
    O.enablePan = false; O.enableDamping = true; O.dampingFactor = .08; O.rotateSpeed = .7;
    O.minDistance = 200; O.maxDistance = 700; O.target.set(0, 0, 0);
    O.enabled = !studio;

    // two camera poses: assembled (3/4 front) and taken apart (side-on so the stack reads)
    const POSE = {
      closed: {az: 30, el: 12, d: 410},
      open: {az: 24, el: 24, d: 700}
    };
    const setPose = ({az, el: e, d}) => {
      const a = az * Math.PI / 180, b = e * Math.PI / 180;
      C.position.set(Math.sin(a) * Math.cos(b) * d, Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d);
      C.lookAt(O.target);
    };
    setPose(POSE.closed);

    let spread = 0, need = true, anim = null, hover = null, last = 0;
    const apply = () => {
      const t = ease(spread);
      for (const p of PARTS) groups[p.id].position.z = p.ex * t;
      rig.rotation.x = -Math.PI / 2 * t;
      rig.position.y = -8 * t;
      if (t > 0) rig.rotation.y = 0;
      need = true;
    };
    // pull the camera back as the stack grows, so it always fits
    const tween = (from, to, dur, step, done) => {
      cancelAnimationFrame(anim); const t0 = performance.now();
      const f = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; step(from + (to - from) * k); need = true; if (k < 1) anim = requestAnimationFrame(f); else done && done(); };
      anim = requestAnimationFrame(f);
    };
    const poseAt = t => {
      const e = ease(t), mix = (a, b) => a + (b - a) * e;
      return {az: mix(POSE.closed.az, POSE.open.az), el: mix(POSE.closed.el, POSE.open.el), d: mix(POSE.closed.d, POSE.open.d)};
    };
    function explode(target, {dur = 1400, moveCamera = true} = {}) {
      const from = spread, startCam = C.position.clone();
      const endPose = poseAt(target);
      tween(from, target, reduce ? 0 : dur * Math.abs(target - from), v => {
        spread = v; apply();
        if (moveCamera) {
          const k = Math.abs(target - from) > 1e-6 ? (v - from) / (target - from) : 1, e = ease(k);
          const a = endPose.az * Math.PI / 180, b = endPose.el * Math.PI / 180;
          const end = new T.Vector3(Math.sin(a) * Math.cos(b) * endPose.d, Math.sin(b) * endPose.d, Math.cos(a) * Math.cos(b) * endPose.d);
          C.position.copy(startCam).lerp(end, e); C.lookAt(O.target);
        }
      }, () => el.classList.toggle('is-open', target > .5));
    }

    // size
    const size = () => {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); R.domElement.style.width = w + 'px'; R.domElement.style.height = h + 'px';
      C.aspect = w / h; C.updateProjectionMatrix(); need = true;
    };
    new ResizeObserver(size).observe(stage); size();

    // labels (interactive mode): small-caps tags that follow each part once it's apart
    const labelBox = el.querySelector('.h3-labels');
    const tags = {};
    if (labelBox) for (const p of PARTS) { const s = document.createElement('span'); s.textContent = p.name; labelBox.append(s); tags[p.id] = s; }
    const v = new T.Vector3();
    const placeTags = () => {
      if (!labelBox) return;
      const w = stage.clientWidth, h = stage.clientHeight;
      for (const p of PARTS) {
        const s = tags[p.id], on = hover === p.id;
        s.classList.toggle('on', on);
        if (!on) continue;
        const box = new T.Box3().setFromObject(groups[p.id]);
        v.set(box.max.x, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2).project(C);
        s.style.transform = `translate(${((v.x + 1) / 2 * w + 14).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      }
    };

    // hover / tap a part: caption shows its name and spec
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    const cap = el.querySelector('.h3-cap');
    const setHover = id => {
      if (id === hover) return; hover = id;
      pickable.forEach(m => { if (m.material.emissive) m.material.emissive.setHex(m.userData.part === id ? 0x2f3a20 : 0); });
      if (cap) {
        const p = PARTS.find(q => q.id === id);
        cap.innerHTML = p ? `<b>${p.name}</b><span>${p.spec}</span>` : cap.dataset.idle;
      }
      need = true;
    };
    if (cap) cap.dataset.idle = cap.innerHTML;
    if (!studio) {
      const pick = e => {
        const r = R.domElement.getBoundingClientRect();
        ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
        ray.setFromCamera(ptr, C);
        const hit = ray.intersectObjects(pickable, false)[0];
        return hit ? hit.object.userData.part : null;
      };
      R.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) setHover(pick(e)); });
      R.domElement.addEventListener('pointerleave', () => setHover(null));
      let down = null;
      R.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
      R.domElement.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) setHover(pick(e)); });
      O.addEventListener('start', () => { idle = false; });
      O.addEventListener('change', () => need = true);
    }

    // gentle idle sway (not for reduced motion; stops for good once the visitor takes over)
    let idle = !reduce && !studio, visible = true;
    const t0 = performance.now();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) video.play().catch(() => {}); else video.pause(); }).observe(el);

    const loop = now => {
      requestAnimationFrame(loop);
      if (studio || !visible) return;
      if (idle && spread === 0) { rig.rotation.y = Math.sin((now - t0) / 4200) * .22; need = true; }
      const playing = !video.paused && video.readyState >= 2;
      if (O.update()) need = true;
      if (need || (playing && now - last > 32)) { R.render(S, C); placeTags(); need = false; last = now; }
    };
    if (!studio) { requestAnimationFrame(loop); video.play().catch(() => {}); }

    const api = {
      explode, el,
      set: t => { spread = t; apply(); },
      pose: p => setPose(p),
      rig, ground, renderer: R, scene: S, camera: C, video, groups,
      render: () => { R.render(S, C); },
      seek: t => new Promise(res => { video.pause(); const done = () => { vtex.needsUpdate = true; res(); }; if (Math.abs(video.currentTime - t) < .01 && video.readyState >= 2) return done(); video.addEventListener('seeked', done, {once: true}); video.currentTime = t; }),
      still: src => new Promise(res => new T.TextureLoader().load(src, tx => { tx.encoding = T.sRGBEncoding; screenMat.map = tx; screenMat.needsUpdate = true; res(); })),
      live: () => { screenMat.map = vtex; screenMat.needsUpdate = true; },
      ready: () => new Promise(res => video.readyState >= 2 ? res() : video.addEventListener('loadeddata', res, {once: true}))
    };
    el._hifi = api;
    el.classList.add('is-ready');
    return api;
  }
  window.Hifi3D = {mount, PARTS};
})();
