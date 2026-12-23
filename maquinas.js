// Máquinas 3D propias. Cada función devuelve un grupo con .tick(t) para animarlo.
const MAQ = (() => {
  const T = THREE;
  const m = (c, r = .55, k = .15, e) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: k, ...(e ? { emissive: e } : {}) });
  const M = {
    blanco: m(0xf4f6f5, .38, .05), gris: m(0xaab6b9, .4, .45), oscuro: m(0x24363d, .42, .3), negro: m(0x101b20, .6, .2),
    acero: m(0xd5dcde, .24, .85), rojo: m(0xe2703a, .4, .1), pant: m(0x0b2229, .15, .2, 0x2a8c97), luz: new T.MeshBasicMaterial({ color: 0xffffff }),
    haz: new T.MeshBasicMaterial({ color: 0xfff1c9 }), chispa: new T.PointsMaterial({ color: 0xffe2a0, size: .07, transparent: true, depthWrite: false })
  };
  // los colores están en sRGB; se pasan a lineal para que se vean como en la web
  Object.values(M).forEach(x => { x.color.convertSRGBToLinear(); x.emissive && x.emissive.convertSRGBToLinear(); });
  // caja con cantos redondeados (las piezas muy finas quedan rectas)
  const caja = (w, h, d) => {
    const min = Math.min(w, h, d); if (min < .1) return new T.BoxGeometry(w, h, d);
    const r = Math.min(.1, min * .32), n = 7, g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), p = g.attributes.position, q = g.attributes.normal, v = new T.Vector3(), s = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); s.set(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)); v.addScaledVector(s, -.5 / n).normalize();
      p.setXYZ(i, s.x * (w / 2 - r) + v.x * r, s.y * (h / 2 - r) + v.y * r, s.z * (d / 2 - r) + v.z * r); q.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  };
  // estudio de luz: da los reflejos suaves sobre el metal y la pintura
  const estudio = r => {
    const s = new T.Scene(), p = (w, h, d, x, y, z, k) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(k, k, k) })); o.position.set(x, y, z); s.add(o); };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(.34, .4, .42), side: T.BackSide })));
    p(16, .5, 9, 0, 14, 2, 5); p(.5, 9, 12, -16, 5, 3, 3); p(.5, 7, 5, 16, 4, 6, 1.8); p(10, 5, .5, 2, 4, 18, 1.2); p(50, .5, 50, 0, -9, 0, .16);
    const g = new T.PMREMGenerator(r), e = g.fromScene(s, .035).texture; g.dispose(); return e;
  };
  const box = (p, w, h, d, mat, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(caja(w, h, d), mat);
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
  };
  const cil = (p, r, h, mat, x, y, z, eje, r2 = r) => {
    const o = new T.Mesh(new T.CylinderGeometry(r2, r, h, 40), mat);
    if (eje === 'x') o.rotation.z = Math.PI / 2; if (eje === 'z') o.rotation.x = Math.PI / 2;
    o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
  };
  const tubo = (p, pts, r, mat) => {
    const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), 60, r, 10), mat);
    o.castShadow = true; p.add(o); return o;
  };
  const rejilla = (p, w, h, x, y, z, n = 7) => { for (let i = 0; i < n; i++) box(p, w, h / n * .45, .03, M.negro, x, y - h / 2 + h / n * (i + .5), z); };
  const consola = (p, x, z, giro = 0) => {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = giro; p.add(g);
    box(g, .75, .08, .6, M.oscuro, 0, .04); box(g, .5, 1.1, .35, M.blanco, 0, .6);
    const c = new T.Group(); c.position.set(0, 1.5, .05); c.rotation.x = -.18; g.add(c);
    box(c, .95, .75, .14, M.oscuro); box(c, .8, .48, .02, M.pant, 0, .08, .08);
    for (let i = 0; i < 5; i++) box(c, .09, .07, .03, i === 4 ? M.rojo : M.gris, -.3 + i * .15, -.27, .08);
    return g;
  };
  const chispas = (p, n = 46) => {
    const a = new Float32Array(n * 3), s = [...Array(n)].map(() => [Math.random(), (Math.random() - .5) * 2, Math.random(), (Math.random() - .5) * 2]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
    const o = new T.Points(g, M.chispa); o.frustumCulled = false; p.add(o);
    o.tick = (t, x, y, z) => {
      s.forEach((q, i) => { const k = (t * 1.9 + q[0]) % 1; a[i * 3] = x + q[1] * k * .8; a[i * 3 + 1] = y + q[2] * k * 1.1 - k * k * 1.3; a[i * 3 + 2] = z + q[3] * k * .8; });
      g.attributes.position.needsUpdate = true;
    };
    return o;
  };

  function laser() {
    const g = new T.Group();
    box(g, 6.4, .7, 3.3, M.blanco, 0, .55); box(g, 6.5, .18, 3.4, M.oscuro, 0, .12);
    box(g, 6.42, .1, 3.32, M.rojo, 0, .72);
    for (const x of [-2.1, 0, 2.1]) { box(g, 1.7, .32, .03, M.gris, x, .42, 1.66); box(g, .3, .05, .05, M.negro, x, .5, 1.69); }
    box(g, 5.7, .04, 2.7, M.negro, 0, .9);
    for (let i = 0; i < 24; i++) box(g, .035, .14, 2.7, M.gris, -2.76 + i * .24, .96);
    for (const z of [-1.52, 1.52]) { box(g, 6.4, .24, .2, M.oscuro, 0, 1.01, z); box(g, 6.2, .05, .07, M.acero, 0, 1.15, z); }
    box(g, 4.9, .05, 2.3, M.acero, 0, 1.05);
    // recorrido: brida con agujeros
    const pts = [], cx = 0, cz = 0;
    const arco = (x, z, r, n) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } };
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; arco(cx + Math.cos(a) * .68, cz + Math.sin(a) * .68, .1, 14); }
    arco(cx, cz, .36, 44); arco(cx, cz, .95, 90);
    for (const s of [-1, 1]) pts.push([s * 1.25, -.8], [s * 2.2, -.8], [s * 2.2, .8], [s * 1.25, .8], [s * 1.25, -.8]);
    const fino = []; let corte = [];
    pts.forEach((p, i) => { if (!i) return; const q = pts[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]), n = Math.max(1, Math.ceil(d / .05));
      // salto sin cortar entre figuras
      const salto = d > .22 && !(i > pts.length - 11 && (pts.length - i) % 5 !== 0);
      for (let k = 1; k <= n; k++) { fino.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); corte.push(!salto); } });
    const seg = []; const cuenta = [];
    fino.forEach((p, i) => { if (i && corte[i]) seg.push(fino[i - 1][0], 1.082, fino[i - 1][1], p[0], 1.082, p[1]); cuenta.push(seg.length / 3); });
    // surco con cuerpo: pequeñas tiras
    const nSeg = seg.length / 6, tiras = new T.InstancedMesh(new T.BoxGeometry(1, .012, .028), M.negro, nSeg), dm = new T.Object3D();
    for (let i = 0; i < nSeg; i++) { const [a, , b, c, , d] = seg.slice(i * 6, i * 6 + 6); dm.position.set((a + c) / 2, 1.08, (b + d) / 2); dm.rotation.y = -Math.atan2(d - b, c - a); dm.scale.x = Math.hypot(c - a, d - b) + .012; dm.updateMatrix(); tiras.setMatrixAt(i, dm.matrix); }
    tiras.frustumCulled = false; g.add(tiras);
    const puente = new T.Group(); g.add(puente);
    box(puente, .52, .5, 3.5, M.blanco, 0, 1.72); box(puente, .54, .1, 3.52, M.rojo, 0, 1.55);
    for (const z of [-1.55, 1.55]) box(puente, .75, .45, .34, M.oscuro, 0, 1.34, z);
    box(puente, .06, .08, 3.1, M.acero, .29, 1.8);
    const cab = new T.Group(); puente.add(cab);
    box(cab, .3, .95, .42, M.oscuro, .46, 1.78); box(cab, .32, .24, .44, M.blanco, .46, 2.1); cil(cab, .06, .3, M.acero, .46, 1.24, 0, 'y', .13);
    const haz = cil(cab, .016, .16, M.haz, .46, 1.12, 0); haz.castShadow = false;
    const foco = new T.PointLight(0xffd9a0, 1.6, 2.6); foco.position.set(.46, 1.3, 0); cab.add(foco);
    const ch = chispas(g);
    consola(g, 3.95, 1.2, .35);
    box(g, 1, 1.9, 1.5, M.blanco, -4.1, .98, -.5); box(g, 1.02, .12, 1.52, M.rojo, -4.1, 1.6, -.5); rejilla(g, .7, .7, -4.1, .8, .27, 8);
    g.tick = t => {
      const i = Math.floor((t * 62) % (fino.length + 60)), j = Math.min(i, fino.length - 1), p = fino[j], on = corte[j] && i < fino.length;
      puente.position.x = p[0] - .46; cab.position.z = p[1]; haz.visible = ch.visible = on; foco.intensity = on ? 1.3 + Math.sin(t * 50) * .4 : 0;
      tiras.count = Math.floor(cuenta[j] / 2); if (on) ch.tick(t, p[0], 1.1, p[1]);
    };
    g.foto = 7.5; return g;
  }

  function plegadora() {
    const g = new T.Group();
    for (const x of [-2.35, 2.35]) { box(g, .3, 3.1, .7, M.blanco, x, 1.6, -.75); box(g, .3, .95, 1.6, M.blanco, x, .52, -.1); box(g, .3, .85, 1.6, M.blanco, x, 2.75, -.1); box(g, .32, .12, 1.62, M.rojo, x, 2.45, -.1); }
    box(g, 4.4, .95, .3, M.blanco, 0, .55, .1); box(g, 4.4, .2, .4, M.oscuro, 0, 1.1, .1); box(g, 4.3, .12, .24, M.acero, 0, 1.25, .1);
    box(g, 4.4, 1.6, .15, M.oscuro, 0, 1.8, -1); box(g, 5, .5, .9, M.oscuro, 0, 3.35, -.35);
    const r = new T.Group(); g.add(r);
    box(r, 4.4, 1.05, .28, M.blanco, 0, 2.65, .1); box(r, 4.42, .1, .3, M.rojo, 0, 2.32, .1); box(r, 4.3, .22, .18, M.oscuro, 0, 2.04, .1);
    const pun = new T.Mesh(new T.CylinderGeometry(.13, .015, .42, 4), M.acero); pun.scale.set(1, 1, 1); pun.visible = false; r.add(pun);
    box(r, 4.2, .34, .07, M.acero, 0, 1.78, .1); box(r, 4.2, .08, .03, M.acero, 0, 1.58, .1);
    for (const x of [-1.75, 1.75]) { cil(g, .23, .8, M.gris, x, 3.3, .2); cil(r, .11, .8, M.acero, x, 3.15, .2); }
    const f = new T.Group(), b = new T.Group(); f.position.set(0, 1.33, .1); b.position.copy(f.position); g.add(f, b);
    box(f, 3.3, .035, .95, M.acero, 0, 0, .475); box(b, 3.3, .035, .7, M.acero, 0, 0, -.35);
    box(g, .1, .1, .9, M.oscuro, 2.75, 2.6, .8); const c = new T.Group(); c.position.set(2.75, 2.05, 1.3); c.rotation.y = -.35; g.add(c);
    box(c, .85, 1.05, .16, M.oscuro); box(c, .7, .55, .02, M.pant, 0, .16, .09); for (let i = 0; i < 4; i++) box(c, .1, .08, .03, i ? M.gris : M.rojo, -.24 + i * .16, -.32, .09);
    box(g, .5, .14, .35, M.rojo, 1.2, .07, 1.5);
    g.tick = t => { const k = (t * .32) % 1, s = k < .35 ? k / .35 : k < .6 ? 1 : k < .85 ? 1 - (k - .6) / .25 : 0, e = s * s * (3 - 2 * s), d = Math.max(0, (e - .55) / .45);
      r.position.y = -.24 * e - .02 * d; const a = (k < .85 && k > .35 ? 1 : d) * .72; f.rotation.x = -a; b.rotation.x = a; f.position.y = b.position.y = 1.33 - .05 * a; };
    g.foto = 6.6; return g;
  }

  function guillotina() {
    const g = new T.Group();
    for (const x of [-2.5, 2.5]) { box(g, .4, 2.5, 1.5, M.blanco, x, 1.3, -.3); box(g, .42, .12, 1.52, M.rojo, x, 2.1, -.3); }
    box(g, 4.7, .85, 1.1, M.blanco, 0, .55, -.1); box(g, 4.7, .1, 1.5, M.acero, 0, 1.03, .1);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) cil(g, .045, .05, M.oscuro, -2 + i * .5, 1.09, .3 + j * .32);
    box(g, 4.7, .95, .55, M.blanco, 0, 2.25, -.35); box(g, 4.72, .1, .57, M.rojo, 0, 2.1, -.35); box(g, 4.7, .16, .5, M.oscuro, 0, 1.75, -.3);
    for (let i = 0; i < 10; i++) { cil(g, .07, .34, M.acero, -2.05 + i * .455, 1.56, -.12); cil(g, .1, .05, M.negro, -2.05 + i * .455, 1.38, -.12); }
    const h = box(g, 4.6, .42, .06, M.acero, 0, 1.6, -.45); h.rotation.z = .035;
    for (const x of [-1.6, 0, 1.6]) { box(g, .2, .1, 1.3, M.gris, x, 1.02, 1.4); box(g, .1, .9, .1, M.oscuro, x, .52, 1.9); }
    const ch = box(g, 3.6, .035, 1.7, M.acero, 0, 1.14, 1), ca = box(g, 3.6, .035, .55, M.acero, 0, 1.14, -.75);
    box(g, .1, 1, .1, M.oscuro, 3.15, 1.1, .7); const c = new T.Group(); c.position.set(3.15, 1.8, .75); c.rotation.set(-.2, -.3, 0); g.add(c);
    box(c, .8, .65, .14, M.oscuro); box(c, .66, .4, .02, M.pant, 0, .07, .08); box(c, .1, .08, .03, M.rojo, .25, -.23, .08);
    g.tick = t => { const k = (t * .38) % 1; h.position.y = 1.72 - .32 * Math.sin(Math.min(1, k * 2.2) * Math.PI); const cae = Math.max(0, k - .24); ch.position.z = 1 - (k > .8 ? (k - .8) * 1.2 : 0) + (k < .06 ? -.24 * (1 - k / .06) : 0); ca.position.y = 1.14 - Math.min(1.05, cae * cae * 22); ca.rotation.x = Math.min(.5, cae * 2); ca.visible = k < .7; };
    g.foto = 6.8; return g;
  }

  function compresor() {
    const g = new T.Group();
    cil(g, .62, 3.5, M.blanco, 0, .95, 0, 'x'); for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(.62, 32, 20), M.blanco); e.scale.x = .42; e.position.set(s * 1.75, .95, 0); e.castShadow = true; g.add(e); cil(g, .63, .06, M.rojo, s * 1.45, .95, 0, 'x'); for (const z of [-.42, .42]) box(g, .22, .45, .12, M.oscuro, s * 1.2, .24, z); }
    box(g, 3.2, .1, 1.15, M.oscuro, 0, 1.6);
    box(g, 2, 1.45, 1.2, M.blanco, -.55, 2.38); box(g, 2.02, .12, 1.22, M.rojo, -.55, 2.95); rejilla(g, .62, .75, -1.1, 2.3, .61, 8);
    const c = box(g, .7, .5, .05, M.oscuro, -.05, 2.45, .61); box(g, .55, .3, .02, M.pant, -.05, 2.5, .645);
    cil(g, .32, 1, M.oscuro, 1.05, 2.05, 0, 'x'); for (let i = 0; i < 9; i++) cil(g, .37, .035, M.gris, .65 + i * .1, 2.05, 0, 'x');
    const v = new T.Group(); v.position.set(1.62, 2.05, 0); g.add(v); for (let i = 0; i < 6; i++) { const p = box(v, .03, .5, .1, M.acero); p.rotation.x = i * Math.PI / 6; }
    cil(g, .07, .35, M.acero, 1.1, 1.65, .4); cil(g, .17, .06, M.acero, .75, 1.95, .5, 'z'); const ag = box(g, .02, .13, .02, M.rojo, .75, 1.98, .54);
    tubo(g, [[.45, 2.6, .3], [.7, 2.75, .45], [1.2, 2.6, .5], [1.55, 2, .5], [1.6, 1.4, .3]], .05, M.acero);
    g.tick = t => { v.rotation.x = t * 9; ag.rotation.z = -.6 + Math.sin(t * 1.4) * .35; };
    g.foto = 5.2; return g;
  }

  function soldadora() {
    const g = new T.Group();
    box(g, 1.15, 1.75, 1.35, M.blanco, -1.3, 1.1); box(g, 1.17, .12, 1.37, M.rojo, -1.3, 1.7); box(g, 1.2, .1, 1.4, M.oscuro, -1.3, .2); rejilla(g, .8, .6, -1.3, .65, .69, 7);
    box(g, .7, .45, .04, M.oscuro, -1.3, 1.3, .69); box(g, .58, .32, .02, M.pant, -1.3, 1.31, .715);
    for (const x of [-1.7, -.9]) for (const z of [-.5, .5]) cil(g, .1, .1, M.negro, x, .1, z, 'z');
    box(g, 2.3, .12, 1.4, M.gris, 1.25, 1.05); for (const x of [.3, 2.2]) for (const z of [-.55, .55]) box(g, .12, 1, .12, M.oscuro, x, .5, z);
    box(g, 1.7, .06, .55, M.acero, 1.25, 1.15, .1); const pv = box(g, 1.7, .6, .06, M.acero, 1.25, 1.45, -.17);
    const cor = box(g, 1, .04, .05, M.oscuro, 1.25, 1.2, -.12);
    const a = new T.Group(); g.add(a);
    const pi = new T.Group(); pi.rotation.x = .85; a.add(pi); cil(pi, .05, .42, M.acero, 0, .22, 0, 'y', .07); box(pi, .16, .5, .18, M.oscuro, 0, .65); box(pi, .13, .5, .13, M.rojo, 0, .7, .28).rotation.x = -.9;
    tubo(g, [[-.75, 1.8, 0], [-.2, 2.5, .3], [.6, 2.6, 1], [1.2, 2.1, 1.1], [1.3, 1.85, .78]], .045, M.negro);
    const luz = new T.PointLight(0xffe0b0, 2, 3); g.add(luz); const ch = chispas(g, 30);
    g.tick = t => { const x = 1.25 + Math.sin(t * .5) * .16; a.position.set(x, 1.2, -.1); luz.position.set(x, 1.4, .1); luz.intensity = 1.4 + Math.sin(t * 60) * .5; ch.tick(t, x, 1.2, -.08); };
    g.foto = 5; return g;
  }

  function grabadora() {
    const g = new T.Group();
    box(g, 2.6, .85, 1.7, M.blanco, 0, .5); box(g, 2.62, .1, 1.72, M.rojo, 0, .82); box(g, 2.8, .1, 1.8, M.oscuro, 0, .97); box(g, 2.6, .1, 1.7, M.oscuro, 0, .06);
    box(g, .28, 2, .32, M.gris, -.75, 2, -.45); box(g, .1, 1.8, .04, M.acero, -.75, 2, -.27);
    const c = new T.Group(); g.add(c); box(c, .4, .38, 1.5, M.blanco, -.75, 2.6, .25); box(c, .41, .08, 1.51, M.rojo, -.75, 2.5, .25); box(c, .3, .22, .3, M.oscuro, -.75, 2.32, .75); cil(c, .12, .14, M.negro, -.75, 2.16, .75);
    box(g, 1.1, .05, .9, M.acero, -.75, 1.05, .4); box(g, .75, .06, .55, M.oscuro, -.75, 1.1, .5);
    const t = []; for (let i = 0; i < 11; i++) t.push(box(g, .025 + (i % 3) * .015, .012, .26, M.luz, -1 + i * .05, 1.137, .5));
    const hz = cil(g, .01, 1, M.haz, -.75, 1.63, .6);
    box(g, .95, .65, .07, M.oscuro, .7, 1.65, -.2); box(g, .85, .54, .02, M.pant, .7, 1.66, -.155); box(g, .12, .3, .1, M.oscuro, .7, 1.2, -.25); box(g, .8, .04, .28, M.gris, .7, 1.04, .35);
    const de = new T.Vector3(-.75, 2.1, .75), a = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    g.tick = s => { const k = (s * .35) % 1.25, n = Math.min(10, Math.floor(k * 11)); t.forEach((b, i) => b.visible = i <= n); a.set(-1 + n * .05, 1.14, .5 + Math.sin(s * 40) * .13); d.subVectors(de, a); hz.scale.y = d.length(); hz.position.copy(a).addScaledVector(d, .5); hz.quaternion.setFromUnitVectors(up, d.normalize()); hz.visible = k < 1; };
    g.foto = 4.3; return g;
  }

  function accesorios() {
    const g = new T.Group();
    box(g, 1.3, 1.9, 1.3, M.blanco, -.8, 1.15); box(g, 1.32, .12, 1.32, M.rojo, -.8, 1.8); box(g, 1.35, .12, 1.35, M.oscuro, -.8, .2); rejilla(g, .9, .8, -.8, .85, .66, 9); box(g, .4, .24, .03, M.pant, -.8, 1.52, .66);
    for (const x of [-1.25, -.35]) for (const z of [-.5, .5]) cil(g, .11, .1, M.negro, x, .11, z, 'z');
    cil(g, .2, .2, M.oscuro, -.8, 2.2, 0); tubo(g, [[-.8, 2.25, 0], [-.7, 2.95, 0], [.1, 3.3, .1], [.9, 3, .2], [1.2, 2.45, .25]], .15, M.gris); cil(g, .42, .4, M.oscuro, 1.25, 2.2, .26, 'y', .16);
    for (let i = 0; i < 2; i++) { cil(g, .3, .8, M.acero, .55 + i * .75, .42, .5 - i * .1); for (const y of [.03, .82]) cil(g, .33, .07, M.rojo, .55 + i * .75, y, .5 - i * .1); for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; box(g, .02, .7, .02, M.gris, .55 + i * .75 + Math.cos(a) * .3, .42, .5 - i * .1 + Math.sin(a) * .3); } }
    cil(g, .1, .1, M.acero, .25, .05, 1.05); cil(g, .1, .1, M.rojo, .55, .05, 1.15); cil(g, .07, .22, M.acero, .85, .11, 1.1);
    g.tick = () => { }; g.foto = 5; return g;
  }
  function impresora() {
    const g = new T.Group();
    box(g, 2.7, .75, 2.3, M.blanco, 0, .5); box(g, 2.74, .1, 2.34, M.rojo, 0, .82); box(g, 2.5, .12, 2.1, M.oscuro, 0, .07);
    for (const x of [-1.25, 1.25]) for (const z of [-1.05, 1.05]) box(g, .2, 2.5, .2, M.blanco, x, 2.05, z);
    box(g, 2.7, .42, 2.3, M.blanco, 0, 3.4); box(g, 2.74, .09, 2.34, M.rojo, 0, 3.22);
    box(g, 2.35, 2.3, .06, M.oscuro, 0, 2.05, -1.1); box(g, .06, 2.3, 1.95, M.oscuro, -1.28, 2.05, 0);
    box(g, .8, .42, .04, M.oscuro, .75, .5, 1.16); box(g, .66, .3, .03, M.pant, .75, .51, 1.18); rejilla(g, .9, .32, -.7, .48, 1.16, 5);
    box(g, 1.9, .1, 1.6, M.acero, 0, .98, 0); box(g, 1.7, .04, 1.4, M.negro, 0, 1.05, 0);
    for (const x of [-1.02, 1.02]) cil(g, .045, 2.2, M.acero, x, 2.1, -.85);
    // pieza que crece capa por capa
    const N = 34, capas = []; for (let i = 0; i < N; i++) { const k = i / N, w = .8 - .3 * Math.sin(k * Math.PI), c = box(g, w, .042, w, M.rojo, 0, 1.1 + i * .038, 0); c.rotation.y = k * 1.5; capas.push(c); }
    const y = new T.Group(); g.add(y); box(y, 2.15, .13, .14, M.acero, 0, .5, -.32); for (const x of [-1.02, 1.02]) box(y, .22, .26, .7, M.oscuro, x, .5, -.55);
    const c = new T.Group(); y.add(c); box(c, .36, .46, .34, M.oscuro, 0, .5, -.05); box(c, .37, .08, .35, M.rojo, 0, .62, -.05); cil(c, .1, .16, M.acero, 0, .2, 0, 'y', .1); cil(c, .02, .12, M.acero, 0, .07, 0, 'y', .08);
    cil(g, .5, .08, M.oscuro, 1.52, 2.2, -.1, 'x'); cil(g, .36, .22, M.rojo, 1.64, 2.2, -.1, 'x'); cil(g, .5, .08, M.oscuro, 1.78, 2.2, -.1, 'x');
    g.tick = t => { const n = Math.min(N, Math.floor((t * 2.2) % (N + 6)) + 1); capas.forEach((q, i) => q.visible = i < n); y.position.y = 1.1 + n * .038; c.position.x = Math.sin(t * 5) * .3; c.position.z = Math.cos(t * 5) * .06; };
    g.foto = 5.2; return g;
  }
  return { impresora, laser, plegadora, guillotina, compresor, soldadora, grabadora, accesorios, estudio, M };
})();
