#!/usr/bin/env node
/**
 * Converts the hand-authored RML mascot sources (design/rive/genvalue-mascots/*.rml)
 * into Lottie JSON for the free lottie-web canvas player.
 *
 * Rive plays three state-machine layers at once (Body, Blink, Ambient). Lottie has a
 * single timeline, so each dino is baked into four named segments (markers):
 *   idle      - loops; body idle + blink + ambient, length is a common multiple
 *   hoverIn   - one shot; body hover-in pose
 *   hoverLoop - loops; body hover hold + blink + ambient
 *   hoverOut  - one shot; eases from the hover pose back to the idle start pose
 *
 * Usage: node design/lottie/build-mascots.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const RML_DIR = join(here, "../rive/genvalue-mascots");
const OUT_DIR = join(here, "../../public/animations/mascots");

const MASCOTS = [
  { file: "nova.rml", prefix: "Nova", out: "nova.json" },
  { file: "forge.rml", prefix: "Forge", out: "forge.json" },
  { file: "sentry.rml", prefix: "Sentry", out: "sentry.json" },
];

const FPS = 60;
const HOVER_OUT_FRAMES = 30;
const MAX_LOOP_FRAMES = 1200;
const EPS = 0.01;
const STANDARD_EASE = [0.42, 0, 0.58, 1];
const FEATHER_WORLD_TO_CELLS = 1 / 8;
const GLOW_RINGS = 7;
const GLOW_RING_OPACITY = 0.22;

// ---------------------------------------------------------------- XML

function parseXml(source) {
  const text = source.replace(/<!--[\s\S]*?-->/g, "");
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const tagPattern = /<(\/?)([A-Za-z][\w]*)([^>]*?)(\/?)>/g;
  for (const [, closing, tag, rawAttrs, selfClosing] of text.matchAll(tagPattern)) {
    if (closing) {
      stack.pop();
      continue;
    }
    const attrs = {};
    for (const [, key, value] of rawAttrs.matchAll(/([\w]+)="([^"]*)"/g)) attrs[key] = value;
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }
  return root;
}

const num = (el, key, fallback) => (el.attrs[key] !== undefined ? Number(el.attrs[key]) : fallback);
const childrenOf = (el, tag) => el.children.filter((c) => c.tag === tag);

function indexById(el, map = new Map()) {
  if (el.attrs.id) map.set(el.attrs.id, el);
  for (const child of el.children) indexById(child, map);
  return map;
}

// ---------------------------------------------------------------- easing math

const bez = (p0, p1, p2, p3, s) => {
  const u = 1 - s;
  return u * u * u * p0 + 3 * u * u * s * p1 + 3 * u * s * s * p2 + s * s * s * p3;
};

function solveBezierParam(x1, x2, x) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (bez(0, x1, x2, 1, mid) < x) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function easeProgress([x1, y1, x2, y2], u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return bez(0, y1, y2, 1, solveBezierParam(x1, x2, u));
}

const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function splitAt(points, t) {
  const [p0, p1, p2, p3] = points;
  const a = lerp2(p0, p1, t);
  const b = lerp2(p1, p2, t);
  const c = lerp2(p2, p3, t);
  const d = lerp2(a, b, t);
  const e = lerp2(b, c, t);
  const f = lerp2(d, e, t);
  return [
    [p0, a, d, f],
    [f, e, c, p3],
  ];
}

/** Sub-curve of a cubic timing curve between bezier params s0 and s1. */
function subCurve(points, s0, s1) {
  const left = s1 < 1 ? splitAt(points, s1)[0] : points;
  const t = s1 > 0 ? s0 / s1 : 0;
  return t > 0 ? splitAt(left, t)[1] : left;
}

// ---------------------------------------------------------------- Rive keyframes

function parseAnimations(artboard) {
  const animations = {};
  for (const la of childrenOf(artboard, "LinearAnimation")) {
    const tracks = new Map();
    for (const ko of childrenOf(la, "KeyedObject")) {
      for (const kp of childrenOf(ko, "KeyedProperty")) {
        const keyframes = childrenOf(kp, "KeyFrameDouble")
          .map((kf) => {
            const interp = kf.attrs.interpolationType ?? "hold";
            const cubic = kf.children.find((c) => c.tag === "CubicEaseInterpolator");
            return {
              frame: Number(kf.attrs.frame),
              value: Number(kf.attrs.value),
              interp,
              ease: cubic
                ? [num(cubic, "x1", 0.42), num(cubic, "y1", 0), num(cubic, "x2", 0.58), num(cubic, "y2", 1)]
                : STANDARD_EASE,
            };
          })
          .sort((a, b) => a.frame - b.frame);
        tracks.set(`${ko.attrs.objectId}|${kp.attrs.property}`, keyframes);
      }
    }
    animations[la.attrs.name] = {
      duration: Number(la.attrs.duration),
      loop: la.attrs.loopValue === "loop",
      tracks,
    };
  }
  return animations;
}

function evalKeyframes(kfs, t) {
  if (t <= kfs[0].frame) return kfs[0].value;
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (t < b.frame) {
      const u = (t - a.frame) / (b.frame - a.frame);
      if (a.interp === "hold") return a.value;
      if (a.interp === "linear") return a.value + (b.value - a.value) * u;
      return a.value + (b.value - a.value) * easeProgress(a.ease, u);
    }
  }
  return kfs[kfs.length - 1].value;
}

/** Value approaching t from the left (differs from evalKeyframes only at hold steps). */
function evalKeyframesLeft(kfs, t) {
  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (t > a.frame && t <= b.frame) {
      const u = (t - a.frame) / (b.frame - a.frame);
      if (a.interp === "hold") return a.value;
      if (a.interp === "linear") return a.value + (b.value - a.value) * u;
      return a.value + (b.value - a.value) * easeProgress(a.ease, u);
    }
  }
  return evalKeyframes(kfs, t);
}

function segmentAt(kfs, t) {
  for (let i = 0; i < kfs.length - 1; i++) {
    if (t >= kfs[i].frame && t < kfs[i + 1].frame) return [kfs[i], kfs[i + 1]];
  }
  return null;
}

const stretchKeyframes = (kfs, factor) => kfs.map((kf) => ({ ...kf, frame: kf.frame * factor }));
const constant = (value) => [{ frame: 0, value, interp: "hold", ease: STANDARD_EASE }];

// ---------------------------------------------------------------- scalar track baking

/**
 * Appends keyframes for one window of the master timeline.
 * `out` items: { t, v, ease } where ease is "hold" | "linear" | { o:[x,y], i:[x,y] }.
 */
function emitWindow(out, kfs, duration, loop, segStart, segLength, phase) {
  const end = phase + segLength;
  const points = new Set([phase, end]);
  const firstCycle = loop ? Math.floor(phase / duration) : 0;
  const lastCycle = loop ? Math.floor(end / duration) : 0;
  for (let c = firstCycle; c <= lastCycle; c++) {
    for (const kf of kfs) {
      const local = c * duration + kf.frame;
      if (local > phase && local < end) points.add(local);
    }
    if (loop) {
      const wrap = c * duration;
      if (wrap > phase && wrap < end) points.add(wrap);
    }
  }
  const sorted = [...points].sort((a, b) => a - b);
  const animTime = (local) => {
    if (!loop) return local;
    const cycle = Math.floor(local / duration + 1e-9);
    return local - cycle * duration;
  };

  for (let k = 0; k < sorted.length - 1; k++) {
    const l0 = sorted[k];
    const l1 = sorted[k + 1];
    const a0 = animTime(l0);
    const a1 = a0 + (l1 - l0);
    const v0 = evalKeyframes(kfs, a0);
    const v1 = evalKeyframesLeft(kfs, a1);
    const segment = segmentAt(kfs, a0);
    let ease;
    if (!segment || segment[0].interp === "hold") ease = "hold";
    else if (segment[0].interp === "linear" || Math.abs(v1 - v0) < 1e-9) ease = "linear";
    else {
      const [a, b] = segment;
      const u0 = (a0 - a.frame) / (b.frame - a.frame);
      const u1 = (a1 - a.frame) / (b.frame - a.frame);
      const [x1, y1, x2, y2] = a.ease;
      const s0 = u0 <= 0 ? 0 : solveBezierParam(x1, x2, u0);
      const s1 = u1 >= 1 ? 1 : solveBezierParam(x1, x2, u1);
      const q = subCurve(
        [
          [0, 0],
          [x1, y1],
          [x2, y2],
          [1, 1],
        ],
        s0,
        s1,
      );
      const dx = q[3][0] - q[0][0];
      const dy = q[3][1] - q[0][1];
      ease =
        Math.abs(dy) < 1e-9 || Math.abs(dx) < 1e-9
          ? "linear"
          : {
              o: [(q[1][0] - q[0][0]) / dx, (q[1][1] - q[0][1]) / dy],
              i: [(q[2][0] - q[0][0]) / dx, (q[2][1] - q[0][1]) / dy],
            };
    }

    pushKeyframe(out, segStart + (l0 - phase), v0, ease);

    const isLast = k === sorted.length - 2;
    const nextStart = isLast ? Number.NaN : evalKeyframes(kfs, animTime(l1));
    if (ease !== "hold" && (isLast || Math.abs(nextStart - v1) > 1e-9)) {
      pushKeyframe(out, segStart + (l1 - phase) - EPS, v1, "hold");
    }
  }
}

function pushKeyframe(out, t, v, ease) {
  const last = out[out.length - 1];
  if (last && t <= last.t + 1e-6) return;
  out.push({ t, v, ease });
}

// ---------------------------------------------------------------- Lottie helpers

const round = (n, p = 4) => Math.round(n * 10 ** p) / 10 ** p;
const isAnimated = (track) => Array.isArray(track);

function toLottieKeyframes(list, map, dims = 1) {
  return list.map((kf, i) => {
    const s = [map(kf.v)].flat().map((n) => round(n));
    if (i === list.length - 1) return { t: round(kf.t, 3), s };
    if (kf.ease === "hold") return { t: round(kf.t, 3), s, h: 1 };
    const o = kf.ease === "linear" ? [0, 0] : kf.ease.o;
    const iT = kf.ease === "linear" ? [1, 1] : kf.ease.i;
    const rep = (n) => Array(dims).fill(round(n));
    return { t: round(kf.t, 3), s, o: { x: rep(o[0]), y: rep(o[1]) }, i: { x: rep(iT[0]), y: rep(iT[1]) } };
  });
}

function scalarProp(track, map) {
  if (!isAnimated(track)) return { a: 0, k: round(map(track)) };
  return { a: 1, k: toLottieKeyframes(track, map) };
}

function evalBakedTrack(list, t) {
  if (t <= list[0].t) return list[0].v;
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i];
    const b = list[i + 1];
    if (t < b.t) {
      if (a.ease === "hold") return a.v;
      const u = (t - a.t) / (b.t - a.t);
      if (a.ease === "linear") return a.v + (b.v - a.v) * u;
      return a.v + (b.v - a.v) * easeProgress([a.ease.o[0], a.ease.o[1], a.ease.i[0], a.ease.i[1]], u);
    }
  }
  return list[list.length - 1].v;
}

function vectorProp(tracks, map, total) {
  if (!tracks.some(isAnimated)) return { a: 0, k: tracks.map((t, d) => round(map(t, d))) };
  const reference = tracks.find(isAnimated);
  const lists = tracks.map((t) => (isAnimated(t) ? t : reference.map((kf) => ({ ...kf, v: t }))));
  const sameTiming =
    lists.every((l) => l.length === lists[0].length) &&
    lists[0].every((kf, i) => lists.every((l) => Math.abs(l[i].t - kf.t) < 1e-6 && (l[i].ease === "hold") === (kf.ease === "hold")));
  if (sameTiming) {
    return {
      a: 1,
      k: lists[0].map((kf, i) => {
        const s = lists.map((l, d) => round(map(l[i].v, d)));
        if (i === lists[0].length - 1) return { t: round(kf.t, 3), s };
        if (kf.ease === "hold") return { t: round(kf.t, 3), s, h: 1 };
        const eases = lists.map((l) => (l[i].ease === "linear" ? { o: [0, 0], i: [1, 1] } : l[i].ease));
        return {
          t: round(kf.t, 3),
          s,
          o: { x: eases.map((e) => round(e.o[0])), y: eases.map((e) => round(e.o[1])) },
          i: { x: eases.map((e) => round(e.i[0])), y: eases.map((e) => round(e.i[1])) },
        };
      }),
    };
  }
  const times = [...new Set(lists.flatMap((l) => l.map((kf) => kf.t)))].sort((a, b) => a - b);
  const k = times.map((t, idx) => {
    const s = lists.map((l, d) => round(map(evalBakedTrack(l, t), d)));
    if (idx === times.length - 1) return { t: round(t, 3), s };
    const eases = lists.map((l) => subEase(l, t, times[idx + 1]));
    if (eases.every((e) => e === "hold")) return { t: round(t, 3), s, h: 1 };
    const pick = (e) => (e === "hold" || e === "linear" ? { o: [0, 0], i: [1, 1] } : e);
    return {
      t: round(t, 3),
      s,
      o: { x: eases.map((e) => round(pick(e).o[0])), y: eases.map((e) => round(pick(e).o[1])) },
      i: { x: eases.map((e) => round(pick(e).i[0])), y: eases.map((e) => round(pick(e).i[1])) },
    };
  });
  return { a: 1, k };
}

/** Ease of a baked track restricted to [t0, t1], which never spans one of its keyframes. */
function subEase(list, t0, t1) {
  const idx = list.findIndex((kf, i) => i < list.length - 1 && t0 >= kf.t - 1e-6 && t0 < list[i + 1].t - 1e-6);
  if (idx < 0) return "hold";
  const a = list[idx];
  const b = list[idx + 1];
  if (a.ease === "hold" || a.ease === "linear") return a.ease;
  const [x1, y1, x2, y2] = [a.ease.o[0], a.ease.o[1], a.ease.i[0], a.ease.i[1]];
  const u0 = (t0 - a.t) / (b.t - a.t);
  const u1 = (t1 - a.t) / (b.t - a.t);
  const s0 = u0 <= 0 ? 0 : solveBezierParam(x1, x2, u0);
  const s1 = u1 >= 1 ? 1 : solveBezierParam(x1, x2, u1);
  const q = subCurve(
    [
      [0, 0],
      [x1, y1],
      [x2, y2],
      [1, 1],
    ],
    s0,
    s1,
  );
  const dx = q[3][0] - q[0][0];
  const dy = q[3][1] - q[0][1];
  if (Math.abs(dy) < 1e-9 || Math.abs(dx) < 1e-9) return "linear";
  return { o: [(q[1][0] - q[0][0]) / dx, (q[1][1] - q[0][1]) / dy], i: [(q[2][0] - q[0][0]) / dx, (q[2][1] - q[0][1]) / dy] };
}

const hexToRgba = (argb) => {
  const value = argb.padStart(8, "F");
  const a = parseInt(value.slice(0, 2), 16) / 255;
  const r = parseInt(value.slice(2, 4), 16) / 255;
  const g = parseInt(value.slice(4, 6), 16) / 255;
  const b = parseInt(value.slice(6, 8), 16) / 255;
  return { rgb: [round(r), round(g), round(b)], alpha: a };
};

const groupTransform = () => ({
  ty: "tr",
  p: { a: 0, k: [0, 0] },
  a: { a: 0, k: [0, 0] },
  s: { a: 0, k: [100, 100] },
  r: { a: 0, k: 0 },
  o: { a: 0, k: 100 },
  sk: { a: 0, k: 0 },
  sa: { a: 0, k: 0 },
});

// ---------------------------------------------------------------- conversion

function lcm(a, b) {
  const gcd = (x, y) => (y ? gcd(y, x % y) : x);
  return (a * b) / gcd(a, b);
}

/** Picks a body loop length near `body` whose common multiple with `ambient` stays short. */
function fitLoop(body, ambient) {
  if (lcm(body, ambient) <= MAX_LOOP_FRAMES) return body;
  let best = body;
  let bestLength = Infinity;
  for (let d = Math.round(body * 0.88); d <= Math.round(body * 1.12); d++) {
    const length = lcm(d, ambient);
    if (length < bestLength) {
      best = d;
      bestLength = length;
    }
  }
  return best;
}

function convert({ file, prefix }) {
  const doc = parseXml(readFileSync(join(RML_DIR, file), "utf8"));
  const artboard = doc.children[0].children.find((c) => c.tag === "Artboard");
  const byId = indexById(artboard);
  const anims = parseAnimations(artboard);
  const idle = anims[`${prefix}_Idle`];
  const hoverIn = anims[`${prefix}_HoverIn`];
  const hoverLoop = anims[`${prefix}_HoverLoop`];
  const blink = anims[`${prefix}_Blink`];
  const ambient = anims[`${prefix}_Ambient`];

  const idleBody = fitLoop(idle.duration, ambient.duration);
  const loopBody = fitLoop(hoverLoop.duration, ambient.duration);
  const idleFactor = idleBody / idle.duration;
  const loopFactor = loopBody / hoverLoop.duration;

  const seg = {};
  let cursor = 0;
  for (const [name, length] of [
    ["idle", lcm(idleBody, ambient.duration)],
    ["hoverIn", hoverIn.duration],
    ["hoverLoop", lcm(loopBody, ambient.duration)],
    ["hoverOut", HOVER_OUT_FRAMES],
  ]) {
    seg[name] = { start: cursor, length };
    cursor += length;
  }
  const total = cursor;

  const bodyKeys = new Set([...idle.tracks.keys(), ...hoverIn.tracks.keys(), ...hoverLoop.tracks.keys()]);
  const blinkKeys = new Set(blink.tracks.keys());
  const ambientKeys = new Set(ambient.tracks.keys());
  for (const key of bodyKeys) {
    if (blinkKeys.has(key) || ambientKeys.has(key)) throw new Error(`${file}: ${key} is animated by two layers`);
  }

  /** Returns a static number or a baked keyframe list for an object property. */
  function track(id, prop, setup) {
    const key = `${id}|${prop}`;
    const out = [];
    if (bodyKeys.has(key)) {
      const idleKfs = idle.tracks.has(key) ? stretchKeyframes(idle.tracks.get(key), idleFactor) : constant(setup);
      const inKfs = hoverIn.tracks.get(key) ?? constant(setup);
      const loopKfs = hoverLoop.tracks.has(key) ? stretchKeyframes(hoverLoop.tracks.get(key), loopFactor) : constant(setup);
      emitWindow(out, idleKfs, idleBody, true, seg.idle.start, seg.idle.length, 0);
      emitWindow(out, inKfs, hoverIn.duration, false, seg.hoverIn.start, seg.hoverIn.length, 0);
      emitWindow(out, loopKfs, loopBody, true, seg.hoverLoop.start, seg.hoverLoop.length, 0);
      const outKfs = [
        { frame: 0, value: evalKeyframes(loopKfs, 0), interp: "cubic", ease: STANDARD_EASE },
        { frame: HOVER_OUT_FRAMES, value: evalKeyframes(idleKfs, 0), interp: "hold", ease: STANDARD_EASE },
      ];
      emitWindow(out, outKfs, HOVER_OUT_FRAMES, false, seg.hoverOut.start, seg.hoverOut.length, 0);
    } else if (blinkKeys.has(key) || ambientKeys.has(key)) {
      const anim = blinkKeys.has(key) ? blink : ambient;
      const kfs = anim.tracks.get(key);
      const phases = { idle: 0, hoverIn: 0, hoverLoop: anim === ambient ? hoverIn.duration : 0, hoverOut: 0 };
      for (const name of ["idle", "hoverIn", "hoverLoop", "hoverOut"]) {
        emitWindow(out, kfs, anim.duration, true, seg[name].start, seg[name].length, phases[name]);
      }
    } else {
      return setup;
    }
    const last = out[out.length - 1];
    out.push({ t: total, v: evalBakedTrack(out, total - EPS) ?? last.v });
    return out;
  }

  const scaleTrack = (list, factor) => (isAnimated(list) ? list.map((kf) => ({ ...kf, v: kf.v * factor })) : list * factor);

  function opacityTrack(el, inherited) {
    const own = track(el.attrs.id, "opacity", num(el, "opacity", 1));
    if (!inherited) return own;
    if (isAnimated(own) && isAnimated(inherited)) throw new Error(`${file}: nested animated opacity on ${el.attrs.name}`);
    if (isAnimated(own)) return scaleTrack(own, inherited);
    return scaleTrack(inherited, own);
  }

  function transform(el, opacity) {
    const id = el.attrs.id;
    const x = track(id, "x", num(el, "x", 0));
    const y = track(id, "y", num(el, "y", 0));
    const position =
      isAnimated(x) || isAnimated(y)
        ? { s: true, x: scalarProp(x, (v) => v), y: scalarProp(y, (v) => v) }
        : { a: 0, k: [round(x), round(y), 0] };
    return {
      a: { a: 0, k: [0, 0, 0] },
      p: position,
      s: vectorProp([track(id, "scaleX", num(el, "scaleX", 1)), track(id, "scaleY", num(el, "scaleY", 1))], (v) => v * 100, total),
      r: scalarProp(track(id, "rotation", num(el, "rotation", 0)), (v) => (v * 180) / Math.PI),
      o: scalarProp(opacity, (v) => v * 100),
    };
  }

  function pathItems(shape) {
    const items = [];
    for (const child of shape.children) {
      const x = num(child, "x", 0);
      const y = num(child, "y", 0);
      if (child.tag === "Rectangle") {
        const w = num(child, "width", 0);
        const ox = num(child, "originX", 0.5);
        const oy = num(child, "originY", 0.5);
        const h = track(child.attrs.id, "height", num(child, "height", 0));
        items.push({
          ty: "rc",
          d: 1,
          p: vectorProp([x + w * (0.5 - ox), h], (v, d) => (d === 0 ? v : y + v * (0.5 - oy)), total),
          s: vectorProp([w, h], (v) => v, total),
          r: { a: 0, k: 0 },
        });
      } else if (child.tag === "Ellipse") {
        const w = num(child, "width", 0);
        const h = num(child, "height", 0);
        const ox = num(child, "originX", 0.5);
        const oy = num(child, "originY", 0.5);
        items.push({ ty: "el", d: 1, p: { a: 0, k: [round(x + w * (0.5 - ox)), round(y + h * (0.5 - oy))] }, s: { a: 0, k: [w, h] } });
      } else if (child.tag === "Star") {
        const points = num(child, "points", 5);
        const inner = num(child, "innerRadius", 0.5);
        const rx = num(child, "width", 0) / 2;
        const ry = num(child, "height", 0) / 2;
        const v = [];
        for (let i = 0; i < points * 2; i++) {
          const angle = -Math.PI / 2 + (i * Math.PI) / points;
          const r = i % 2 === 0 ? 1 : inner;
          v.push([round(x + Math.cos(angle) * rx * r), round(y + Math.sin(angle) * ry * r)]);
        }
        items.push(pathShape(v, true));
      } else if (child.tag === "PointsPath") {
        const v = childrenOf(child, "StraightVertex").map((p) => [num(p, "x", 0) + x, num(p, "y", 0) + y]);
        items.push(pathShape(v, child.attrs.isClosed === "true"));
      }
    }
    return items;
  }

  function bounds(shape) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const add = (px, py) => {
      minX = Math.min(minX, px);
      minY = Math.min(minY, py);
      maxX = Math.max(maxX, px);
      maxY = Math.max(maxY, py);
    };
    for (const child of shape.children) {
      const x = num(child, "x", 0);
      const y = num(child, "y", 0);
      if (child.tag === "PointsPath") for (const p of childrenOf(child, "StraightVertex")) add(num(p, "x", 0) + x, num(p, "y", 0) + y);
      else if (child.tag === "Ellipse" || child.tag === "Rectangle" || child.tag === "Star") {
        const w = num(child, "width", 0);
        const h = num(child, "height", 0);
        const cx = x + w * (0.5 - num(child, "originX", 0.5));
        const cy = y + h * (0.5 - num(child, "originY", 0.5));
        add(cx - w / 2, cy - h / 2);
        add(cx + w / 2, cy + h / 2);
      }
    }
    return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY };
  }

  function paints(shape) {
    const out = [];
    for (const child of shape.children) {
      const color = child.children.find((c) => c.tag === "SolidColor");
      if (!color) continue;
      const { rgb, alpha } = hexToRgba(color.attrs.colorValue ?? "FF000000");
      if (child.tag === "Fill") {
        out.push({ ty: "fl", c: { a: 0, k: [...rgb, 1] }, o: { a: 0, k: round(alpha * 100) }, r: 1, bm: 0 });
      } else if (child.tag === "Stroke") {
        const cap = { round: 2, square: 3 }[child.attrs.cap] ?? 1;
        const join = { round: 2, bevel: 3 }[child.attrs.join] ?? 1;
        out.push({
          ty: "st",
          c: { a: 0, k: [...rgb, 1] },
          o: { a: 0, k: round(alpha * 100) },
          w: { a: 0, k: num(child, "thickness", 1) },
          lc: cap,
          lj: join,
          ml: 4,
          bm: 0,
        });
      }
    }
    return out;
  }

  /**
   * Rive feathered fills become stacked translucent ellipses. The canvas player ignores
   * gradient opacity stops, and the stepped falloff suits the pixel style.
   */
  function featheredGroups(shape) {
    const fill = childrenOf(shape, "Fill").find((f) => f.children.some((c) => c.tag === "Feather"));
    if (!fill) return null;
    const feather = num(fill.children.find((c) => c.tag === "Feather"), "strength", 0) * FEATHER_WORLD_TO_CELLS;
    const { rgb, alpha } = hexToRgba(fill.children.find((c) => c.tag === "SolidColor").attrs.colorValue);
    const box = bounds(shape);
    const inner = Math.max(box.w, box.h) / 2 - feather / 2;
    const outer = Math.max(box.w, box.h) / 2 + feather;
    const aspect = box.h / box.w || 1;
    return Array.from({ length: GLOW_RINGS }, (_, i) => {
      const r = Math.max(0.1, inner + ((outer - inner) * i) / (GLOW_RINGS - 1));
      return {
        ty: "gr",
        nm: `Glow ${i + 1}`,
        it: [
          { ty: "el", d: 1, p: { a: 0, k: [round(box.cx), round(box.cy)] }, s: { a: 0, k: [round(r * 2), round(r * 2 * aspect)] } },
          { ty: "fl", c: { a: 0, k: [...rgb, 1] }, o: { a: 0, k: round(alpha * GLOW_RING_OPACITY * 100) }, r: 1, bm: 0 },
          groupTransform(),
        ],
      };
    });
  }

  let nextInd = 0;
  const drawn = [];
  const nulls = [];
  const layerById = new Map();
  const parentOf = new Map();

  const baseLayer = (ty, el, ind, parent) => ({
    ddd: 0,
    ind,
    ty,
    nm: el.attrs.name ?? el.tag,
    sr: 1,
    ao: 0,
    ip: 0,
    op: total,
    st: 0,
    bm: 0,
    ...(parent ? { parent } : {}),
  });

  function walk(el, parentInd, inheritedOpacity) {
    for (const child of el.children) {
      if (child.tag === "Node") {
        const ind = ++nextInd;
        const hasOpacity = child.attrs.opacity !== undefined || bodyKeys.has(`${child.attrs.id}|opacity`) || ambientKeys.has(`${child.attrs.id}|opacity`);
        const opacity = hasOpacity ? opacityTrack(child, inheritedOpacity) : inheritedOpacity;
        nulls.push({ ...baseLayer(3, child, ind, parentInd), ks: transform(child, 1) });
        walk(child, ind, opacity);
      } else if (child.tag === "Shape") {
        if (child.attrs.name === "Hit Area") continue;
        parentOf.set(child, parentInd);
        const glow = featheredGroups(child);
        const contents = [...pathItems(child), ...paints(child)];
        if (!glow && !contents.some((c) => c.ty === "fl" || c.ty === "st")) continue;
        const layer = {
          ...baseLayer(4, child, ++nextInd, parentInd),
          ks: transform(child, opacityTrack(child, inheritedOpacity)),
          shapes: glow ?? [{ ty: "gr", nm: child.attrs.name, it: [...contents, groupTransform()] }],
        };
        layer.source = child;
        drawn.push(layer);
        if (child.attrs.id) layerById.set(child.attrs.id, layer);
      }
    }
  }
  walk(artboard, undefined, undefined);

  // Draw rules: place a layer directly behind its target drawable.
  for (const layer of [...drawn]) {
    const rules = layer.source.children.find((c) => c.tag === "DrawRules");
    if (!rules) continue;
    const target = rules.children.find((c) => c.tag === "DrawTarget");
    const targetLayer = layerById.get(target.attrs.drawableId);
    if (!targetLayer || target.attrs.placementValue !== "after") continue;
    drawn.splice(drawn.indexOf(layer), 1);
    drawn.splice(drawn.indexOf(targetLayer) + 1, 0, layer);
  }

  // Clipping: an alpha track matte built from the clip source sits directly above the clipped layer.
  for (const layer of [...drawn]) {
    const clip = layer.source.children.find((c) => c.tag === "ClippingShape");
    if (!clip) continue;
    const source = byId.get(clip.attrs.sourceId);
    const matte = {
      ...baseLayer(4, source, ++nextInd, parentOf.get(source)),
      nm: `${source.attrs.name} Matte`,
      td: 1,
      ks: transform(source, 1),
      shapes: [
        {
          ty: "gr",
          nm: "Matte",
          it: [...pathItems(source), { ty: "fl", c: { a: 0, k: [1, 1, 1, 1] }, o: { a: 0, k: 100 }, r: 1, bm: 0 }, groupTransform()],
        },
      ],
    };
    layer.tt = 1;
    drawn.splice(drawn.indexOf(layer), 0, matte);
  }

  for (const layer of drawn) delete layer.source;

  return {
    v: "5.12.0",
    fr: FPS,
    ip: 0,
    op: total,
    w: num(artboard, "width", 240),
    h: num(artboard, "height", 240),
    nm: artboard.attrs.name,
    ddd: 0,
    assets: [],
    layers: [...drawn, ...nulls],
    markers: Object.entries(seg).map(([name, { start, length }]) => ({ tm: start, cm: name, dr: length })),
  };
}

function pathShape(vertices, closed) {
  const zeros = vertices.map(() => [0, 0]);
  return { ty: "sh", d: 1, ks: { a: 0, k: { c: closed, v: vertices.map(([x, y]) => [round(x), round(y)]), i: zeros, o: zeros } } };
}

mkdirSync(OUT_DIR, { recursive: true });
for (const mascot of MASCOTS) {
  const data = convert(mascot);
  const json = JSON.stringify(data);
  writeFileSync(join(OUT_DIR, mascot.out), json);
  const markers = data.markers.map((m) => `${m.cm} ${m.tm}+${m.dr}`).join(", ");
  console.log(`${mascot.out}: ${(json.length / 1024).toFixed(1)} KB, ${data.layers.length} layers, ${data.op} frames [${markers}]`);
}
