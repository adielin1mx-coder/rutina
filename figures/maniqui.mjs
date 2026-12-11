// Maniquí articulado dibujado sobre el kit de anatomy. El kit trae la proyección, los sólidos y los cables;
// el cuerpo se arma aquí con esferas unidas (cada parte es la envolvente de sus esferas).
// Mundo en cm: x = derecha de la persona, y = hacia donde mira, z = arriba.
// Esta función se usa igual en Node (para revisar posturas) y dentro de la página.
export function createManiqui(k, G) {
  const RAD = Math.PI / 180;
  const BONE = { torso: 50, arm: 29, fore: 26, thigh: 42, shin: 42, hand: 6, shoulder: 19, hip: 10 };
  const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
  const sub = (a, b) => add(a, b, -1);
  const neg = (a) => [-a[0], -a[1], -a[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const mix = (a, b, t) => a + (b - a) * t;
  const mid = (...p) => p.reduce((s, q) => add(s, q, 1 / p.length), [0, 0, 0]);
  const flip = (v) => [-v[0], v[1], v[2]];
  /** Parte de `v` perpendicular a `axis`; si casi no hay, usa `or`. */
  const perp = (v, axis, or) => {
    const q = add(v, axis, -dot(v, axis));
    if (len(q) > 0.15) return unit(q);
    return unit(add(or, axis, -dot(or, axis)));
  };

  /** Dos huesos: codo o rodilla entre `a` y `b`, doblado hacia `pole`. `over` = cm que faltan para alcanzar. */
  function bend(a, b, l1, l2, pole) {
    const to = sub(b, a);
    const full = len(to);
    const d = Math.min(full, l1 + l2 - 0.01);
    const axis = unit(to);
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return { joint: add(add(a, axis, x), perp(pole, axis, [0, 0, 1]), h), end: add(a, axis, d), over: full - d };
  }

  /** Interpola dos posturas con la misma forma; las direcciones se renormalizan al usarse. */
  function blend(a, b, t) {
    if (b === undefined) return a;
    if (typeof a === "number") return mix(a, b, t);
    if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i], t));
    if (a && typeof a === "object") return Object.fromEntries(Object.keys(a).map((key) => [key, blend(a[key], b[key], t)]));
    return a;
  }

  /** Esqueleto de una postura: posiciones de todas las articulaciones y marcos del tronco. */
  function skeleton(pose) {
    const p = [0, pose.p[0], pose.p[1]];
    const dirs = (deg) => ({ d: [0, Math.sin(deg * RAD), Math.cos(deg * RAD)], f: [0, Math.cos(deg * RAD), -Math.sin(deg * RAD)] });
    const low = dirs(pose.t);
    const up = dirs(pose.t2 ?? pose.t);
    const waist = add(p, low.d, BONE.torso * 0.45);
    const neck = add(waist, up.d, BONE.torso * 0.55);
    const lift = pose.sh ?? 0;
    const gaze = dirs((pose.t2 ?? pose.t) + (pose.look ?? 0)).d;
    const s = { p, waist, neck, low, up, head: add(add(neck, up.d, 8), gaze, 14), over: 0, sides: [] };
    for (const side of [1, -1]) {
      const m = (v) => (side < 0 ? flip(v) : v);
      const local = (v) => add(add([v[0], 0, 0], up.f, v[1]), up.d, v[2]);
      const shoulder = add(add(neck, [side * BONE.shoulder, 0, 0]), up.d, lift - 1);
      const hip = add(p, [side * BONE.hip, 0, 0]);
      const A = (side < 0 && pose.armL) || pose.arm;
      const L = (side < 0 && pose.legL) || pose.leg;
      let elbow, wrist;
      if (A.h) {
        const r = bend(shoulder, m(A.h), BONE.arm, BONE.fore, m(A.e));
        elbow = r.joint;
        wrist = r.end;
        s.over = Math.max(s.over, r.over);
      } else {
        const v = A.local ? local : (x) => x;
        elbow = add(shoulder, unit(m(v(A.u))), BONE.arm);
        wrist = add(elbow, unit(m(v(A.f))), BONE.fore);
      }
      const hand = add(wrist, A.w ? unit(m(A.w)) : unit(sub(wrist, elbow)), BONE.hand);
      let knee, ankle;
      if (L.a) {
        const r = bend(hip, m(L.a), BONE.thigh, BONE.shin, m(L.k));
        knee = r.joint;
        ankle = r.end;
        s.over = Math.max(s.over, r.over);
      } else {
        knee = add(hip, unit(m(L.u)), BONE.thigh);
        ankle = add(knee, unit(m(L.f)), BONE.shin);
      }
      const toe = L.toe ? m(L.toe) : add(ankle, unit(m(L.td ?? [0.15, 1, -0.2])), 17);
      s.sides.push({ side, shoulder, elbow, wrist, hand, hip, knee, ankle, toe });
    }
    return s;
  }

  const poseAt = (mov, t) => blend(mov.A, { ...mov.A, ...mov.B }, t);

  /* ---------- Dibujo ---------- */

  const fmt = (n) => Math.round(n * 10) / 10;
  const outline = (balls, P, shift = [0, 0]) => {
    const R = G.scaleOf(P);
    const pts = [];
    for (const [c, r] of balls) {
      const [x, y] = k.iso(c, P);
      for (let i = 0; i < 22; i++) pts.push([x + shift[0] * R + r * R * Math.cos((i / 22) * 2 * Math.PI), y + shift[1] * R + r * R * Math.sin((i / 22) * 2 * Math.PI)]);
    }
    return "M" + G.hullOf(pts).map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L") + "Z";
  };

  /** Escena de un movimiento con un implemento en el instante t (0–1). */
  function scene(mov, impl, t, P) {
    const V = G.viewOf(P);
    const pose = poseAt(mov, t);
    const s = skeleton(pose);
    const items = [];
    const put = (svg, at, bias = 0) => items.push({ svg, depth: dot(at, V) + bias });
    const flesh = (balls, bias = 0, cls = "mq-skin", at = null) => {
      const r = Math.max(...balls.map((b) => b[1]));
      put(
        `<path class="${cls}" d="${outline(balls, P)}"/><path class="${cls}-hi" d="${outline(balls.map(([c, q]) => [c, q * 0.5]), P, [-r * 0.2, -r * 0.26])}"/>`,
        at ?? mid(...balls.map((b) => b[0])),
        bias,
      );
    };
    const lit = new Set(mov.lit);
    /** Músculo: se pinta justo encima de su hueso si mira a la cámara, o justo debajo si no. */
    const muscle = (name, host, out, balls, side = 1, over = 1.2) => {
      if (!lit.has(name) || (mov.one && side < 0)) return;
      flesh(balls, dot(out, V) > -0.12 ? over : -1.2, "mq-lit", host);
    };
    const solid = (paths, at, tone = "mid", bias = 0) => put(k.solidSvg(paths, { tone }), at, bias);
    const rod = (a, b, r, tone = "mid", bias = 0) => solid(G.disc(0, len(sub(b, a)), r, G.frameAlong(a, sub(b, a)), P), mid(a, b), tone, bias);
    /** Acolchado: caja a lo largo de `d`, con grosor en `n` y ancho en x. */
    const pad = (from, d, long, n, thick, wide, bias = 0) => {
      const F = G.frameOf(from, d, [1, 0, 0], n);
      solid(G.prismOf(F, [[-wide / 2, 0], [wide / 2, 0], [wide / 2, thick], [-wide / 2, thick]], 0, long, P), add(add(from, d, long / 2), n, thick / 2), "mid", bias);
    };
    const post = (x, y, z0, z1, w = 5, bias = 0) => {
      if (z1 - z0 > 1) solid(k.slabOf({ x: x - w / 2, y: y - w / 2, w, d: w, r: 1 }, z0, z1 - z0, P, 4), [x, y, (z0 + z1) / 2], "lo", bias);
    };

    /* Cuerpo */
    const { p, waist, neck, low, up } = s;
    const at = (base, x, f, d, dir = up) => add(add([base[0] + x, base[1], base[2]], dir.f, f), dir.d, d);
    flesh([[add(p, [-8, 0, 0]), 10], [add(p, [8, 0, 0]), 10], [add(waist, [-6, 0, 0]), 9.5], [add(waist, [6, 0, 0]), 9.5]], -2);
    flesh([[at(waist, -6, 0, 0), 9], [at(waist, 6, 0, 0), 9], [at(waist, -11, 0, 14), 11], [at(waist, 11, 0, 14), 11], [at(neck, -12, 0, -3), 7], [at(neck, 12, 0, -3), 7]]);
    const breast = mid(waist, neck);
    flesh([[at(neck, 0, 0, -2), 5.5], [at(neck, 0, 0, 8), 5]]);
    flesh([[s.head, 9.5], [at(s.head, 0, 2, 0), 8.5], [at(s.head, 0, 3, -5), 6.5]], 1);
    for (const q of s.sides) {
      const x = q.side;
      muscle("pecho", breast, up.f, [[at(waist, x * 5, 9, 13), 4.6], [at(waist, x * 14, 7.5, 16), 5], [at(waist, x * 6, 8, 21), 4]], x);
      muscle("abdomen", p, low.f, [[at(p, x * 4, 8.5, 6, low), 3.4], [at(p, x * 4, 8.5, 23, low), 3.8]], x);
      muscle("abdomen", breast, up.f, [[at(waist, x * 4, 8, 0), 3.6], [at(waist, x * 4, 8.5, 6), 3.6]], x);
      muscle("oblicuos", p, add([x * 0.9, 0, 0], low.f, 0.4), [[at(p, x * 13, 4, 8, low), 3.6], [at(p, x * 13, 4, 23, low), 4]], x);
      muscle("dorsal", breast, add([x * 0.5, 0, 0], up.f, -0.9), [[at(waist, x * 16, -5, 17), 4.6], [at(waist, x * 13, -6, 5), 4.6], [at(waist, x * 4, -8, -4), 3]], x);
      muscle("espalda-media", breast, neg(up.f), [[at(waist, x * 4, -9.5, 22), 4], [at(waist, x * 11, -8, 20), 4], [at(waist, x * 4, -9.5, 9), 3.4]], x);
      muscle("trapecio", neck, add(up.d, up.f, -1), [[at(neck, x * 3, -4, 5), 3.8], [at(neck, x * 13, -3, 1 + (pose.sh ?? 0) * 0.8), 4.4], [at(neck, x * 3, -7, -9), 3.4]], x);
      muscle("espalda-baja", p, neg(low.f), [[at(p, x * 4, -8, 7, low), 3.8], [at(p, x * 4, -8, 22, low), 3.6]], x);
      muscle("gluteo", p, neg(low.f), [[at(p, x * 8, -6, -3, low), 8], [at(p, x * 9, -5, 4, low), 6.5]], x);
      muscle("gluteo-medio", p, [x, 0, 0], [[at(p, x * 13, -5, 6, low), 5.8], [at(p, x * 13, -5, -1, low), 5.4]], x, 16);

      // Brazo
      const ua = unit(sub(q.elbow, q.shoulder));
      const fa = unit(sub(q.wrist, q.elbow));
      const fold = perp(fa, ua, up.f); // hacia donde dobla el codo
      const back = neg(fold);
      const armMid = mid(q.shoulder, q.elbow);
      flesh([[q.shoulder, 7.4], [add(q.shoulder, ua, 4), 7]]);
      flesh([[q.shoulder, 6.2], [add(q.shoulder, ua, 12), 5.9], [q.elbow, 4.3]]);
      flesh([[q.elbow, 4.3], [add(q.elbow, fa, 7), 4.7], [q.wrist, 2.9]]);
      flesh([[q.wrist, 2.8], [q.hand, 4]], 0.6);
      const onArm = (n, off, along, r) => [add(add(q.shoulder, ua, along), n, off), r];
      muscle("biceps", armMid, fold, [onArm(fold, 2.9, 11, 3.6), onArm(fold, 3.2, 17, 4), onArm(fold, 2, 24, 2.6)], x);
      muscle("triceps", armMid, back, [onArm(back, 2.8, 8, 3.8), onArm(back, 2.8, 16, 4), onArm(back, 1.6, 24, 2.6)], x);
      const side = perp(add([x, 0, 0], up.d, 0.6), ua, up.d);
      // Las cabezas del hombro rodean el hueso: si el brazo sube, giran con él y quedan arriba.
      const ahead = perp(up.f, ua, up.d);
      muscle("hombro-frontal", q.shoulder, add(ahead, [x * 0.3, 0, 0]), [[add(add(q.shoulder, ahead, 4.2), [x * 1.2, 0, 0]), 4.6], [add(add(q.shoulder, ahead, 3.4), ua, 9), 3.2]], x, 14);
      muscle("hombro-lateral", q.shoulder, side, [[add(q.shoulder, side, 3.6), 5.2], [add(add(q.shoulder, side, 3.4), ua, 9), 3.4]], x, 14);
      muscle("hombro-posterior", q.shoulder, neg(up.f), [[add(add(q.shoulder, up.f, -4.2), [x * 1.5, 0, 0]), 4.6], [add(add(q.shoulder, up.f, -3.4), ua, 8), 3.2]], x);
      muscle("manguito", q.shoulder, neg(up.f), [[at(neck, x * 12, -8, -8), 3.8], [add(q.shoulder, up.f, -4.5), 3.4]], x);
      muscle("antebrazo", mid(q.elbow, q.wrist), V, [[add(q.elbow, fa, 4), 4.4], [add(q.elbow, fa, 10), 4.4], [add(q.elbow, fa, 21), 3]], x);

      // Pierna
      const th = unit(sub(q.knee, q.hip));
      const sh = unit(sub(q.ankle, q.knee));
      const ham = perp(sh, th, neg(low.f)); // hacia donde dobla la rodilla
      const quad = neg(ham);
      const calf = perp(neg(th), sh, neg(low.f));
      const front = neg(calf);
      const thighMid = mid(q.hip, q.knee);
      const shinMid = mid(q.knee, q.ankle);
      flesh([[q.hip, 9.2], [add(q.hip, th, 14), 8.6], [q.knee, 5.8]]);
      flesh([[q.knee, 5.6], [add(add(q.knee, sh, 12), calf, 1), 5.8], [q.ankle, 3.4]]);
      flesh([[q.ankle, 3.6], [add(q.ankle, unit(sub(q.toe, q.ankle)), -3), 3.2], [q.toe, 2.6]]);
      const onThigh = (n, off, along, r) => [add(add(q.hip, th, along), n, off), r];
      const onShin = (n, off, along, r) => [add(add(q.knee, sh, along), n, off), r];
      muscle("cuadriceps", thighMid, quad, [onThigh(quad, 4, 9, 5.4), onThigh(quad, 3.8, 24, 5.4), onThigh(quad, 2.4, 37, 3.6)], x);
      muscle("isquios", thighMid, ham, [onThigh(ham, 4, 10, 5), onThigh(ham, 3.6, 24, 4.8), onThigh(ham, 2, 36, 3)], x);
      const inner = unit(add(perp([-x, 0, 0], th, low.f), quad, 0.7));
      muscle("aductores", thighMid, inner, [onThigh(inner, 4.4, 7, 5), onThigh(inner, 4, 22, 4)], x);
      muscle("pantorrilla", shinMid, calf, [onShin(calf, 3, 8, 4.4), onShin(calf, 3, 16, 4.2), onShin(calf, 1, 28, 2.2)], x);
      muscle("tibial", shinMid, front, [onShin(front, 2.6, 7, 3.2), onShin(front, 2.4, 18, 3), onShin(front, 1.2, 30, 2)], x);
    }

    /* Implemento */
    const [R, L] = s.sides;
    const hands = mov.one ? [R] : s.sides;
    const grip = mid(R.hand, L.hand);
    const plates = (c, r, dir) => {
      const F = G.frameOf(c, [dir, 0, 0], [0, dir, 0], [0, 0, 1]);
      solid(G.disc(0, 4, r, F, P), add(c, [dir * 2, 0, 0]), "hi");
      solid(G.disc(4.4, 7.4, r * 0.72, F, P), add(c, [dir * 6, 0, 0]), "mid", 0.5);
    };
    if (impl === "barra" || impl === "smith") {
      const c = mov.bar === "espalda" ? at(neck, 0, -10, -1) : mov.bar === "cadera" ? at(p, 0, 14, 0, low) : grip;
      const half = 52;
      const g = Math.min(Math.abs(R.hand[0]), half - 8);
      const on = (x) => [x, c[1], c[2]];
      rod(on(-g), on(g), 1.3, "hi", 0.3);
      rod(on(g), on(half + 12), 1.3, "hi");
      rod(on(-half - 12), on(-g), 1.3, "hi");
      for (const d of [1, -1]) {
        plates(on(d * half), mov.disco ?? 17, d);
        if (impl === "smith") post(d * 41, c[1] - 4, 0, Math.max(185, c[2] + 15), 3.5, -2);
      }
    }
    if (impl === "mancuerna") {
      for (const q of mov.juntas ? [{ hand: grip, side: 1 }] : hands) {
        const e = mov.eje ?? [1, 0, 0];
        const a = unit(q.side < 0 ? flip(e) : e);
        rod(add(q.hand, a, -7), add(q.hand, a, 7), 1.4, "hi", 0.4);
        for (const d of [-1, 1]) rod(add(q.hand, a, d * 7), add(q.hand, a, d * 14), 7, "hi");
      }
    }
    if (impl === "disco") rod(add(grip, [-2, 0, 0]), add(grip, [2, 0, 0]), 15, "hi", 1);
    if (impl === "polea" && mov.polea) {
      const { p: from, lados, cruz, a: where, ancho = 4 } = mov.polea;
      const pairs = lados || cruz ? hands.map((q) => [q, [q.side * from[0] * (cruz ? -1 : 1), from[1], from[2]]]) : [[null, from]];
      for (const [q, a] of pairs) {
        const lateral = Math.abs(a[0]) > 30;
        const away = lateral ? [Math.sign(a[0]) * 9, 0, 0] : [0, (Math.sign(a[1]) || 1) * 9, 0];
        const b = add(a, away);
        post(b[0], b[1], 0, Math.max(a[2] + 14, 96), 8, -3);
        // Pila de placas detrás de la columna
        const w = add(b, away, 1.3);
        for (let i = 0; i < 5; i++) solid(k.slabOf({ x: w[0] - 7, y: w[1] - 7, w: 14, d: 14, r: 1.5 }, 4 + i * 5, 4.2, P, 4), [w[0], w[1], 6 + i * 5], i === 4 ? "hi" : "mid", -2);
        const F = lateral ? G.frameOf(add(a, [0, -1.5, 0]), [0, 1, 0], [0, 0, 1], [1, 0, 0]) : G.frameOf(add(a, [-1.5, 0, 0]), [1, 0, 0], [0, 1, 0], [0, 0, 1]);
        solid(G.disc(0, 3, 5, F, P), a, "hi");
        const to = where === "tobillo" ? R.ankle : q ? q.hand : mov.one ? R.hand : grip;
        put(k.wireSvg(k.iso(a, P), k.iso(to, P), { tone: "hi", ends: "both", size: 1.6 }), mid(a, to), 0);
        if (where !== "tobillo" && (q || mov.one)) rod(add(to, [-5, 0, 0]), add(to, [5, 0, 0]), 1.5, "hi", 0.6);
        if (where !== "tobillo" && !q && !mov.one) rod(add(L.hand, [-ancho, 0, 0]), add(R.hand, [ancho, 0, 0]), 1.5, "hi", 0.6);
      }
    }
    if (impl === "maquina" && mov.brazo) {
      // Brazo de palanca: del eje de giro a la manija
      for (const q of hands) {
        const e = [q.side * mov.brazo[0], mov.brazo[1], mov.brazo[2]];
        rod(add(e, [-2, 0, 0]), add(e, [2, 0, 0]), 5, "hi");
        rod(e, q.hand, 2, "mid", -0.5);
        rod(add(q.hand, [-6, 0, 0]), add(q.hand, [6, 0, 0]), 1.7, "hi", 0.6);
        post(e[0], e[1], 0, e[2], 4, -2);
      }
    }

    /* Apoyos: bancos, respaldos, rodillos */
    const draw = {
      respaldo(a) {
        const from = at(p, 0, -15.5, a.desde ?? -8, low);
        const long = a.largo ?? 72;
        pad(from, low.d, long, low.f, 5, 26, -14);
        if (pose.t < -20) for (const d of [20, long - 14]) post(0, add(from, low.d, d)[1], 0, add(from, low.d, d)[2] - 1, 5, -20);
      },
      asiento(a) {
        pad([0, p[1] - 12, p[2] - 15.5], [0, 1, 0], a.largo ?? 34, [0, 0, 1], 5, 30, -12);
        post(0, p[1] + 4, 0, p[2] - 15.5, 6, -16);
      },
      caja(a) {
        const [x, y, w, d, z0, z1] = a.en;
        solid(k.slabOf({ x: x - w / 2, y: y - d / 2, w, d, r: 2 }, z0, z1 - z0, P, 6), [x, y, (z0 + z1) / 2], "mid", a.bias ?? 0);
        if (a.patas) for (const e of [-1, 1]) post(x, y + e * (d / 2 - 8), 0, z0, 5, (a.bias ?? 0) - 4);
      },
      pecho() {
        const c = at(waist, 0, 11.5, 8);
        pad(c, up.d, 22, up.f, 5, 22, 3);
        const foot = at(c, 0, 5, 8);
        post(0, foot[1] + 2, 0, foot[2], 5, 2);
      },
      "barra-fija": (a) => rod([-46, a.y ?? 0, a.z], [46, a.y ?? 0, a.z], 1.6, "hi", 0.5),
      postes: (a) => [a.x, -a.x].forEach((x) => post(x, a.y ?? 0, 0, a.z, 5, -3)),
      paralelas(a) {
        for (const x of [26, -26]) {
          rod([x, -26, a.z], [x, 26, a.z], 1.8, "hi");
          for (const y of [-24, 24]) post(x, y, 0, a.z - 1.5, 3.5, -2);
        }
      },
      // Rodillo contra el tobillo, con su palanca desde el eje de la rodilla
      rodillo(a) {
        for (const q of s.sides) {
          const shin = unit(sub(q.ankle, q.knee));
          const n = perp(sub(q.hip, q.knee), shin, a.recto ?? [0, 0, -1]);
          const c = add(add(q.ankle, shin, -5), a.detras ? n : neg(n), 7);
          rod(add(c, [-7, 0, 0]), add(c, [7, 0, 0]), 4, "hi", a.detras ? 0 : 2);
          if (q.side > 0) {
            rod(add(q.knee, [12, 0, 0]), add(c, [12, 0, 0]), 1.8, "mid", 4);
            rod(add(q.knee, [10, 0, 0]), add(q.knee, [14, 0, 0]), 5, "hi", 5);
          }
        }
      },
      plataforma(a) {
        const n = unit(a.dir);
        const c = a.en ? mix3(a.en[0], a.en[1], t) : mid(R.ankle, L.ankle, R.toe, L.toe);
        const along = unit(cross(n, [1, 0, 0]));
        const base = add(c, n, 3.5);
        pad(add(base, along, -20), along, 40, n, 4, 54, -4);
        for (const d of [1, -1]) {
          rod(add(base, [d * 24, 0, 0], 1), add(add(base, [d * 24, 0, 0]), n, 22), 2, "mid", -6);
          plates(add(add(base, [d * 27, 0, 0]), n, 13), 16, d);
        }
      },
      hombreras() {
        for (const q of s.sides) {
          const c = add(q.shoulder, [q.side * -4, -9, 8.5]);
          pad(c, [0, 1, 0], 20, [0, 0, 1], 5, 12, 2);
          rod(add(c, [0, 0, 3]), add(c, [0, -25, 3]), 2, "mid", -3);
        }
        post(0, R.shoulder[1] - 36, 0, 178, 8, -10);
      },
      muslos() {
        const c = mid(R.knee, L.knee);
        pad([0, c[1] - 12, c[2] + 6.5], [0, 1, 0], 12, [0, 0, 1], 7, 46, 6);
      },
      rodillas(a) {
        for (const q of s.sides) {
          const x = q.knee[0] + q.side * (a.dentro ? -8 : 8);
          pad([x, q.knee[1] - 10, q.knee[2] - 7], [0, 1, 0], 16, [0, 0, 1], 13, 5, a.dentro ? -1 : 2);
        }
      },
      cadera() {
        pad([0, p[1] + 14, p[2] - 16], [0, 0, 1], 14, [0, -1, 0], 6, 30, -4);
        post(0, p[1] + 11, 0, p[2] - 14, 6, -8);
      },
      rueda() {
        rod(add(grip, [-2.5, 0, 0]), add(grip, [2.5, 0, 0]), 8, "hi", 1);
        rod(add(L.hand, [-5, 0, 0]), add(R.hand, [5, 0, 0]), 1.5, "hi", 0.4);
      },
    };
    const mix3 = (a, b, q) => a.map((v, i) => mix(v, b[i], q));
    for (const a of supports(mov, impl)) draw[a.tipo](a);

    items.sort((a, b) => a.depth - b.depth);
    return items.map((i) => i.svg).join("");
  }

  const supports = (mov, impl) => (mov.apoyos ?? []).filter((a) => !a.solo || a.solo.includes(impl));

  /** Movimiento con los cambios que pide un implemento (postura, apoyos, cámara). */
  const resolve = (mov, impl) => ({ ...mov, ...(mov.con?.[impl] ?? {}) });

  /** Encuadre que sirve para todo el recorrido, y la base sobre la que se apoya. */
  function stage(mov, impl, width, height) {
    const pts = [];
    for (const t of [0, 0.5, 1]) {
      const s = skeleton(poseAt(mov, t));
      pts.push(add(s.head, [0, 0, 10]), add(s.head, [0, 10, 0]), add(s.head, [0, -10, 0]), s.p, s.waist);
      for (const q of s.sides) pts.push(q.hand, q.elbow, q.knee, q.ankle, q.toe, q.shoulder);
      if (impl === "barra" || impl === "smith") {
        const c = mov.bar === "espalda" ? s.neck : mov.bar === "cadera" ? s.p : mid(s.sides[0].hand, s.sides[1].hand);
        for (const x of [64, -64]) pts.push([x, c[1], c[2] + 17], [x, c[1], c[2] - 17]);
      }
      if (impl === "mancuerna") for (const q of s.sides) pts.push(add(q.hand, [q.side * 14, 0, 7]), add(q.hand, [0, 14, -7]));
      if (impl === "smith") for (const d of [41, -41]) pts.push([d, s.neck[1], 188]);
    }
    if (impl === "polea" && mov.polea) {
      const [x, y, z] = mov.polea.p;
      const far = Math.abs(x) > 30 ? [x + Math.sign(x) * 28, y, Math.max(96, z + 14)] : [x, y + (Math.sign(y) || 1) * 28, Math.max(96, z + 14)];
      pts.push(far);
      if (mov.polea.lados || mov.polea.cruz) pts.push(flip(far));
    }
    if (impl === "maquina" && mov.brazo) for (const d of [1, -1]) pts.push([d * mov.brazo[0], mov.brazo[1], mov.brazo[2] + 5]);
    for (const a of supports(mov, impl)) {
      if (a.tipo === "caja") for (const d of [1, -1]) pts.push([a.en[0] + (d * a.en[2]) / 2, a.en[1] + (d * a.en[3]) / 2, a.en[5]]);
      if (a.tipo === "barra-fija") pts.push([46, 0, a.z + 3], [-46, 0, a.z + 3]);
      if (a.tipo === "hombreras") pts.push([0, -46, 180]);
      if (a.tipo === "plataforma") for (const d of [1, -1]) pts.push([d * 38, 88, 108], [d * 30, 40, 110]);
    }
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const plan = { x: Math.min(...xs) - 10, y: Math.min(...ys) - 10, r: 8 };
    plan.w = Math.max(...xs) + 10 - plan.x;
    plan.d = Math.max(...ys) + 10 - plan.y;
    const P = k.fitProjection([...pts, ...k.boxCorners(plan, -6, 0)], width, height, { pad: 14, azimuth: mov.cam ?? 30, elevation: mov.alto ?? 18 });
    const base =
      `<path class="iso-halo" d="${k.haloOf(plan, -6, 6, P)}"/>` +
      k.solidSvg(k.slabOf(plan, -6, 6, P, 8, 1.2), { tone: "lo" }) +
      k.lineSvg(k.planOutline(k.insetPlan(plan, 4), 0, P), { tone: "faint" });
    return { P, base };
  }

  return { scene, stage, resolve, skeleton, poseAt };
}
