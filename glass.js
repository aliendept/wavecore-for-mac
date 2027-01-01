/* Draws the silk behind the pages. On the home page it also turns the sections into a stack of cards, and moves sixteen
   pieces of thick glass that take another shape on every card. Nothing here is stored, and nothing is sent anywhere. */
(() => {
  "use strict";

  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const cards = [...document.querySelectorAll(".card")];
  const COUNT = 16;
  const smooth = (value) => { const x = Math.min(Math.max(value, 0), 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const mix = (a, b, share) => a + (b - a) * share;

  // MARK: Shapes. Every piece of glass has a middle, half a width and half a height, in CSS pixels inside of the stage.

  // The wave of the icon
  const wave = [.12, .22, .2, .3, .46, .52, 1, .4, .56, .68, .3, .42, .2, .26, .14, .1];
  const curves = {
    flat: new Array(COUNT).fill(.5),
    bass: [.92, .95, .9, .82, .7, .6, .52, .46, .42, .42, .44, .47, .5, .54, .57, .58],
    vocal: [.2, .24, .3, .38, .48, .6, .72, .82, .88, .86, .78, .66, .54, .44, .36, .3],
    loudness: [.94, .88, .78, .66, .54, .45, .38, .34, .34, .38, .45, .54, .66, .77, .86, .92],
  };
  const curve = [...curves.vocal];

  // The sign for infinity, measured, so that the beads run at one speed
  const loop = Array.from({ length: 401 }, (_, k) => {
    const a = k / 400 * Math.PI * 2, d = 1 + Math.sin(a) ** 2;
    return { x: Math.cos(a) / d, y: Math.sin(a) * Math.cos(a) / d * 1.25, s: 0 };
  });
  for (let k = 1; k < loop.length; k++) loop[k].s = loop[k - 1].s + Math.hypot(loop[k].x - loop[k - 1].x, loop[k].y - loop[k - 1].y);
  const onLoop = (share) => {
    const s = (share % 1) * loop[400].s;
    let low = 0, high = 400;
    while (high - low > 1) { const middle = (low + high) >> 1; if (loop[middle].s > s) high = middle; else low = middle; }
    const part = (s - loop[low].s) / (loop[high].s - loop[low].s);
    return [mix(loop[low].x, loop[high].x, part), mix(loop[low].y, loop[high].y, part)];
  };

  // The night, in parts of the stage: six pieces flow together to a cloud, one is the moon, the others are stars.
  const night = [
    [.1, .285, .36, .078], [-.13, .235, .095], [.02, .17, .145], [.2, .195, .118], [.335, .255, .085], [-.235, .28, .07],
    [-.06, -.06, .31],
    [.12, -.13, .05], [.34, -.33, .062], [.47, -.08, .034], [-.42, -.36, .042], [-.49, .02, .026], [.12, -.45, .028], [-.4, .3, .034], [.52, .36, .026], [.27, -.05, .024],
  ];

  const shapes = {
    wave(i, w, h, t) {
      const step = w / COUNT, breath = 1 + .1 * Math.sin(t * .8 + i * .7);
      return [(i + .5) * step, h / 2, step * .33, Math.max(h * .5 * wave[i] * breath, step * .34)];
    },
    infinity(i, w, h, t) {
      // An odd number of beads: they pass between each other where the ways cross. The last one hides in another.
      const share = Math.min(i, 14) / 15 + t * .022, [x, y] = onLoop(share);
      const size = Math.min(w * .5, h * 1.1) * .92, bead = size * (.047 + .095 * smooth(Math.abs(x) * 1.15));
      return [w / 2 + x * size, h / 2 + y * size, bead - (i === 15 ? 4 : 0), bead - (i === 15 ? 4 : 0)];
    },
    equalizer(i, w, h) {
      const step = w / COUNT, half = Math.max(h * .5 * curve[i], step * .36);
      return [(i + .5) * step, h - half, step * .36, half];
    },
    covers(i, w, h, t) {
      const cell = Math.min(w, h) / 4, x = i % 4, y = Math.floor(i / 4), lift = Math.sin(t * .7 + x * .9 + y * 1.3) * cell * .025;
      return [w / 2 + (x - 1.5) * cell, h / 2 + (y - 1.5) * cell + lift, cell * .43, cell * .43];
    },
    moon(i, w, h, t) {
      const size = Math.min(w * .92, h), [x, y, wide, high = wide] = night[i];
      const at = (dx, dy, k = 1) => [w / 2 + (x + dx) * size, h / 2 + (y + dy) * size, wide * size * k, high * size * k];
      if (i < 6) return at(.022 * Math.sin(t * .35), .006 * Math.sin(t * .6 + i));
      if (i === 6) return at(0, .008 * Math.sin(t * .45));
      return at(0, .006 * Math.sin(t * .5 + i * 2), 1 + .22 * Math.sin(t * (.9 + i % 3 * .35) + i * 2.3));
    },
    line(i, w, h, t) {
      const step = w / COUNT;
      return [(i + .5) * step, h / 2 + Math.sin(t * .7 + i * .55) * h * .2, step * .3, Math.min(step * .3, 13)];
    },
    ring(i, w, h, t) {
      // Around the text
      const angle = i / COUNT * Math.PI * 2 + t * .09, size = Math.min(w, h) / 2;
      const bead = Math.max(size * .055, 7) * (1 + .45 * Math.sin(angle * 2 + t * .9));
      const power = w < 500 ? .3 : .78, bow = (value) => Math.sign(value) * Math.abs(value) ** power;
      const across = w < 500 ? w / 2 + 9 : Math.min(w / 2, Math.max(size * 1.42, 400));
      return [w / 2 + bow(Math.cos(angle)) * across, h / 2 + bow(Math.sin(angle)) * (h / 2 - bead), bead, bead];
    },
  };

  // Drawing on the equalizer
  const equalizer = document.getElementById("equalizer");
  const presets = [...document.querySelectorAll("[data-curve]")];
  let goal = [...curve];
  presets.forEach((button) => button.addEventListener("click", () => {
    goal = [...curves[button.dataset.curve]];
    presets.forEach((other) => other.setAttribute("aria-pressed", other === button));
  }));
  if (equalizer) {
    let previous = null;
    const draw = (event) => {
      const box = equalizer.getBoundingClientRect();
      const index = Math.min(Math.max(Math.floor((event.clientX - box.left) / box.width * COUNT), 0), COUNT - 1);
      const value = Math.min(Math.max(1 - (event.clientY - box.top) / box.height, .05), 1);
      const from = previous ?? { index, value }, count = Math.abs(index - from.index);
      for (let step = 0; step <= count; step++) {
        const share = count ? step / count : 1;
        goal[from.index + Math.sign(index - from.index) * step] = from.value + (value - from.value) * share;
      }
      previous = { index, value };
      presets.forEach((button) => button.setAttribute("aria-pressed", "false"));
    };
    equalizer.addEventListener("pointerdown", (event) => { equalizer.setPointerCapture(event.pointerId); draw(event); });
    equalizer.addEventListener("pointermove", (event) => { if (previous) draw(event); });
    ["pointerup", "pointercancel"].forEach((name) => equalizer.addEventListener(name, () => { previous = null; }));
  }

  // MARK: Cards

  let current = 0, changed = -10, clock = 0, isPlaced = false;
  // The silk goes on where the page before has left it.
  const drift = calm.matches ? 0 : Date.now() / 1000 % 3600;
  const pieces = new Float32Array(COUNT * 4), start = new Float32Array(COUNT * 4), upload = new Float32Array(COUNT * 4);
  const look = { mood: +(cards[0]?.dataset.mood ?? 0), corner: 0, night: 0 }, lookBefore = { ...look };
  const dots = document.querySelector(".dots");
  let lockedUntil = 0, stages = [];

  function show(index, isStill = false) {
    if (index < 0 || index >= cards.length || (index === current && !isStill)) return false;
    const upper = Math.max(index, current);
    cards.forEach((card, k) => {
      card.classList.toggle("now", k === index);
      card.classList.toggle("before", k < index);
      card.classList.toggle("after", k > index);
      card.classList.toggle("over", k === upper && index !== current);
      card.inert = k !== index;
      if (k === index) card.scrollTop = index === current - 1 ? card.scrollHeight : 0;
    });
    [...dots.children].forEach((dot, k) => k === index ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current"));
    start.set(pieces);
    Object.assign(lookBefore, look);
    current = index;
    changed = isStill ? -10 : clock;
    root.classList.toggle("dark", +cards[index].dataset.mood > .5);
    lockedUntil = performance.now() + (calm.matches || isStill ? 250 : 1050);
    if (!isStill) try { history.replaceState(null, "", index ? "#" + cards[index].getAttribute("aria-labelledby") : location.pathname + location.search); } catch { /* Not allowed in some previews */ }
    return true;
  }
  const isLocked = () => performance.now() < lockedUntil;
  // A card that is higher than the window is read to its end first.
  const canScroll = (direction) => {
    const card = cards[current];
    return direction > 0 ? card.scrollTop + card.clientHeight < card.scrollHeight - 2 : card.scrollTop > 2;
  };
  const step = (direction) => { if (!isLocked()) show(current + direction); };

  if (cards.length) {
    cards.forEach((card, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", card.querySelector("h1, h2").textContent.trim());
      dot.addEventListener("click", () => show(index));
      dots.append(dot);
      card.querySelectorAll("h2, .presets, .items li, .small li, .formats, .end > *, footer").forEach((part, k) => part.style.setProperty("--n", k));
      card.addEventListener("transitionend", (event) => { if (event.target === card && event.propertyName === "transform") card.classList.remove("over"); });
    });
    document.querySelectorAll(".hero h1 span").forEach((letter, index) => letter.style.setProperty("--i", index));
    root.classList.add("deck", "still");
    if (!calm.matches) root.classList.add("moving");
    const wanted = cards.findIndex((card) => "#" + card.getAttribute("aria-labelledby") === location.hash);
    show(Math.max(wanted, 0), true);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove("still")));
    document.querySelector(".down").addEventListener("click", () => show(1));

    // One turn of the wheel or one swipe on the trackpad is one card. A trackpad goes on sending events for a second after
    // the fingers have left; those become smaller and smaller, and a new swipe is seen by its growing ones.
    let recent = [], lastWheel = 0, sum = 0, wasReading = false;
    addEventListener("wheel", (event) => {
      if (event.ctrlKey) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? 400 : 1), now = performance.now();
      const direction = Math.sign(delta), size = Math.abs(delta);
      if (!direction) return;
      const isPause = now - lastWheel > 140, last = recent.slice(-3), older = recent.slice(-9, -3);
      const average = (list) => list.reduce((total, value) => total + Math.abs(value), 0) / Math.max(list.length, 1);
      const isTurned = recent.length && Math.sign(recent.at(-1)) !== direction;
      if (isPause || isTurned) { recent = []; sum = 0; }
      const isGrowing = older.length >= 4 && size > 14 && average([...last, delta]) > average(older) * 1.15;
      const isSteady = older.length >= 6 && size >= 60 && average(last) >= average(older) * .98;
      recent.push(delta); recent = recent.slice(-12); lastWheel = now;
      if (!isLocked() && canScroll(direction)) { sum = 0; wasReading = true; return; }
      event.preventDefault();
      if (isLocked()) { sum = Infinity; return; }
      if (wasReading && !isPause && !isGrowing) return;
      wasReading = false;
      if (sum === Infinity && !isGrowing && !isSteady) return;
      if (sum === Infinity) sum = 0;
      sum += size;
      if (sum > 10) { sum = Infinity; recent = []; show(current + direction); }
    }, { passive: false });

    addEventListener("keydown", (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const isButton = event.target.closest?.("a, button");
      const direction = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[event.key] ?? (event.key === " " && !isButton ? (event.shiftKey ? -1 : 1) : 0);
      if (direction) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && canScroll(direction)) { cards[current].scrollBy({ top: direction * innerHeight * .5, behavior: "smooth" }); }
        else step(direction);
        event.preventDefault();
      } else if (event.key === "Home") show(0); else if (event.key === "End") show(cards.length - 1);
    });

    let touch = null;
    addEventListener("touchstart", (event) => {
      const point = event.touches[0];
      touch = event.touches.length > 1 || event.target.closest("#equalizer") ? null : { y: point.clientY, x: point.clientX, down: canScroll(1), up: canScroll(-1) };
    }, { passive: true });
    addEventListener("touchmove", (event) => {
      if (!touch) return;
      const way = touch.y - event.touches[0].clientY;
      if (Math.abs(way) < 38 || Math.abs(way) < Math.abs(touch.x - event.touches[0].clientX) || (way > 0 ? touch.down : touch.up)) return;
      touch = null;
      step(Math.sign(way));
    }, { passive: true });
    addEventListener("hashchange", () => { const index = cards.findIndex((card) => "#" + card.getAttribute("aria-labelledby") === location.hash); if (index >= 0) show(index); });
  }

  // MARK: Picture

  const vertexSource = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
  const silkSource = `
  precision highp float;
  uniform vec2 size;
  uniform float scale, time, mood;

  // Folds of silk, in day and at night
  vec3 silk(vec2 p) {
    float unit = max(size.x, size.y);
    vec2 q = p / unit * 2.1; 
    float t = time * .055;
    vec2 w = q;
    for (float i = 1.; i < 5.; i++) {
      w += vec2(sin(w.y * 1.35 * i + t * (1.1 + i * .23) + i * 1.7), cos(w.x * 1.1 * i - t * (1.3 - i * .11) + i * .6)) * (.44 / i);
    }
    float fold = .5 + .5 * sin(w.x * 2.1 + w.y * 1.3);
    float sheen = pow(.5 + .5 * sin(w.x * 3.4 - w.y * 2.2 + 1.), 3.);
    float tint = .5 + .5 * sin(w.y * 1.4 - q.x * .8 + 2.);
    vec3 day = mix(vec3(.545, .665, .70), vec3(.878, .895, .88), fold);
    day = mix(day, vec3(.86, .775, .775), tint * .5);
    day += vec3(.93, .82, .69) * sheen * .1;
    day = mix(day, vec3(.95), sheen * .22);
    vec3 dark = mix(vec3(.082, .125, .165), vec3(.24, .335, .4), fold);
    dark = mix(dark, vec3(.23, .235, .33), tint * .4) + vec3(.55, .6, .66) * sheen * .13;
    return mix(day, dark, mood);
  }

`;
  const backSource = silkSource + `
  void main() {
    vec3 color = silk(vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale);
    color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 160.;
    gl_FragColor = vec4(color, 1.);
  }`;
  const glassSource = silkSource + `
  uniform vec4 box[${COUNT}];
  uniform float corner; // 0 for round ends, 1 for covers
  uniform float night;  // 1 for the moon, its cloud and the stars

  // The disc that covers a part of the moon. By day it stands beside it, so the moon goes through its phases when it comes.
  float crescent(vec2 p, float disc) {
    float r = box[6].z;
    vec2 other = box[6].xy + vec2(.88, -.475) * r * mix(1.95, .5, night);
    return mix(disc, max(disc, r * .84 - length(p - other)), step(.001, night));
  }
  float star(vec2 p, vec4 b, float disc) {
    vec2 q = pow(abs(p - b.xy) + .001, vec2(.56));
    return mix(disc, (pow(q.x + q.y, 1.786) - b.z * 1.25) * .6, night);
  }
  // The cloud is a group of its own, in front of the rest.
  float field(vec2 p, float cloud) {
    float d = 1e4, melt = mix(7., 20., cloud);
    for (int i = 0; i < ${COUNT}; i++) {
      float isCloud = i < 6 ? step(.5, night) : 0.;
      if (abs(isCloud - cloud) > .5) continue;
      vec4 b = box[i];
      float r = min(b.z, b.w) * mix(1., .3, corner);
      vec2 e = abs(p - b.xy) - b.zw + r;
      float k = length(max(e, 0.)) + min(max(e.x, e.y), 0.) - r;
      if (night > .001) {
        if (i == 6) k = crescent(p, k);
        if (i > 6) k = star(p, b, k);
      }
      float h = clamp(.5 + .5 * (d - k) / melt, 0., 1.);
      d = mix(d, k, h) - melt * h * (1. - h);
    }
    return d;
  }
  vec2 slope(vec2 p, float cloud) {
    vec2 g = vec2(field(p + vec2(1.5, 0.), cloud) - field(p - vec2(1.5, 0.), cloud), field(p + vec2(0., 1.5), cloud) - field(p - vec2(0., 1.5), cloud));
    return g / max(length(g), .001);
  }
  const vec2 lamp = vec2(-.548, -.837);

  // Very small stars far away
  float dust(vec2 p) {
    vec2 cell = floor(p / 46.), at = fract(p / 46.);
    vec3 chance = fract(sin(vec3(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)), dot(cell, vec2(419.2, 371.9)))) * 43758.5453);
    float far = length((at - .2 - chance.xy * .6) * 46.);
    return step(.45, chance.z) * smoothstep(1.7, .3, far) * (.45 + .35 * sin(time * (1. + chance.x * 1.6) + chance.y * 40.));
  }

  void main() {
    vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
    float r = max(box[6].z, 1.), fromMoon = length(p - box[6].xy) / r;
    vec3 light = vec3(0.);
    if (night > .001) {
      light += vec3(.2, .22, .23) * night * (.3 * exp(-max(crescent(p, length(p - box[6].xy) - r), 0.) / (r * .1)) + .75 * exp(-fromMoon * fromMoon * .55));
      light += vec3(.9, .92, .95) * dust(p) * night * smoothstep(2.35, 1.5, fromMoon);
      for (int i = 7; i < ${COUNT}; i++) light += vec3(.3, .32, .33) * night * exp(-length(p - box[i].xy) / max(box[i].z * .55, 1.));
    }
    float d = field(p, 0.);
    // Outside: light, and a shadow
    vec4 color = vec4(light, mix(.2, .34, mood) * (1. - night) * exp(-max(field(p - vec2(0., 20.), 0.), 0.) / 20.));
    if (d < 1.) {
      vec2 g = slope(p, 0.);
      float nearest = 1e4, number = 0.;
      vec4 own = box[0];
      for (int i = 0; i < ${COUNT}; i++) {
        if (i < 6 && night > .5) continue;
        vec2 e = abs(p - box[i].xy) - box[i].zw;
        float k = max(e.x, e.y);
        // The stars stand inside of the square around the moon.
        if (i == 6) k += night * 1000. * step(1.02, length(p - box[6].xy) / r) + night * 900. * step(.5, crescent(p, -1.));
        if (k < nearest) { nearest = k; number = float(i); own = box[i]; }
      }
      float depth = min(30., min(own.z, own.w));
      float inside = clamp(-d / depth, 0., 1.);
      float bend = pow(1. - inside, 2.);
      // Looks through at another place, a little different for each color
      vec2 shift = -g * bend * 120.;
      vec3 seen = vec3(silk(p + shift * .9).r, silk(p + shift).g, silk(p + shift * 1.1).b);
      vec3 glass = mix(seen, vec3(mix(.95, .4, mood)), mix(.34, .1, mood) + .1 * inside);
      // A breath of color; covers have more of it.
      vec3 dye = .5 + .5 * cos(number * 1.9 + vec3(.2, 1.5, 2.9) + (p.x - p.y) * .006);
      dye = mix(vec3(.68, .71, .72), dye, .27);
      glass = mix(glass, dye + .12, mix(.2 * (1. - mood), .55, corner));
      // At night the same glass, with a little light of its own
      vec2 on = (p - box[6].xy) / r;
      vec3 pearl = .5 + .5 * cos(number * 1.9 + vec3(.4, 1.3, 2.4) + (on.x * .9 + on.y * 1.6) * mix(1., 1.5, step(number, 6.5)));
      pearl = mix(vec3(.80, .85, .90), pearl, .26) + .06;
      glass = mix(glass, mix(seen * 1.5, pearl, .5 + .2 * bend), night);
      float lit = max(dot(g, lamp), 0.), under = max(dot(g, -lamp), 0.);
      float line = smoothstep(-4.5, -.8, d) * smoothstep(.6, -.9, d);
      glass += line * (.75 * pow(lit, 1.5) + .42 * pow(under, 2.) + .08) * mix(1., .75, mood * (1. - night)) * (1. + .15 * night);
      // The light from behind gathers at the lower side, as in a glass ball.
      glass += bend * pow(under, 2.) * (1. - bend) * .5 * mix(1., .4, mood * (1. - night));
      glass -= bend * (.5 + .5 * dot(g, -lamp)) * .13 * (1. - line);
      // The window in the upper left
      vec2 spot = p - (own.xy + own.zw * vec2(-.36, -.0) - vec2(0., own.w - min(own.z, own.w) * .62));
      float shining = length(spot * vec2(.8, 1.25)) / max(min(own.z, own.w), 1.);
      glass += smoothstep(.2, .06, shining) * .55 * (1. - corner) * (1. - night) * mix(1., .4, mood) * smoothstep(8., 14., min(own.z, own.w));
      // A long one along the back of the moon
      float along = atan(on.y, on.x) + 3.14159;
      along = along > 3.14159 ? along - 6.28318 : along;
      glass += night * step(5.5, number) * step(number, 6.5) * .6 * smoothstep(.055, .02, abs(length(on) - .86)) * smoothstep(.36, .12, abs(along - .42));
      color = mix(vec4(glass, 1.), color, smoothstep(-.6, .6, d));
    }
    if (night > .5) {
      float c = field(p, 1.);
      // Its shadow falls on the moon and on the sky.
      float shadow = .3 * exp(-max(field(p - vec2(0., 14.), 1.), 0.) / 22.);
      color = vec4(color.rgb * (1. - shadow), max(color.a, shadow * (1. - color.a)));
      if (c < 1.) {
        vec2 g = slope(p, 1.);
        float bend = pow(1. - clamp(-c / min(32., box[0].w), 0., 1.), 2.);
        float height = clamp((box[0].y + box[0].w - p.y) / (box[0].z * .95), 0., 1.);
        vec2 through = p - g * bend * box[0].w * .35;
        vec3 pearl = .5 + .5 * cos(vec3(.6, 1.6, 2.6) + (p.x - box[0].x) / box[0].z * 1.7 + height * 1.6);
        pearl = mix(vec3(.78, .84, .90), pearl, .24) + .05;
        vec3 glass = mix(silk(through) * 1.5, pearl, .3 + .16 * height + .16 * bend);
        // The moon behind it, bent by the glass and a little soft
        float behind = crescent(through, length(through - box[6].xy) - r);
        glass += (vec3(.15, .17, .18) * smoothstep(5., -5., behind) + vec3(.13) * exp(-behind * behind / 22.)) * smoothstep(0., -box[0].w * .5, c);
        float lit = max(dot(g, lamp), 0.), under = max(dot(g, -lamp), 0.);
        float line = smoothstep(-4.5, -.8, c) * smoothstep(.6, -.9, c);
        glass += line * (.86 * pow(lit, 1.5) + .5 * pow(under, 2.) + .12) + bend * pow(under, 2.) * (1. - bend) * .5 - bend * (.5 + .5 * dot(g, -lamp)) * .1 * (1. - line);
        // One long reflection, as on the moon; two of them would look like eyes.
        vec2 arc = (p - box[2].xy) / box[2].z;
        glass += .5 * smoothstep(.06, .02, abs(length(arc) - .8)) * smoothstep(.42, .14, abs(atan(arc.y, arc.x) + 2.25));
        color = mix(vec4(glass, 1.), color, smoothstep(-.6, .6, c));
      }
    }
    gl_FragColor = vec4(min(color.rgb, 1.), color.a);
  }`;

  function painter(canvas, source, alpha) {
    const gl = canvas?.getContext("webgl", { antialias: false, alpha, premultipliedAlpha: true });
    if (!gl) return null;
    let place = null;
    const prepare = () => {
      const program = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, source]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, text); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(shader)); return; }
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return; }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      const names = {};
      place = (name) => names[name] ??= gl.getUniformLocation(program, name);
    };
    prepare();
    canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); place = null; });
    canvas.addEventListener("webglcontextrestored", () => { prepare(); dirty = true; });
    return {
      get isReady() { return !!place; },
      paint(width, height, scale) {
        if (!place) return;
        const w = Math.round(width * scale), h = Math.round(height * scale);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(place("size"), width, height);
        gl.uniform1f(place("scale"), h / height);
        gl.uniform1f(place("time"), clock + drift + 40);
        gl.uniform1f(place("mood"), look.mood);
        if (alpha) { gl.uniform1f(place("corner"), look.corner); gl.uniform1f(place("night"), look.night); gl.uniform4fv(place("box"), upload); }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  let dirty = true, last = 0, quality = 1, slowFrames = 0;
  const pointer = { x: -1e4, y: -1e4 };

  function measure() {
    dirty = true;
    stages = cards.map((card) => {
      const stage = card.querySelector(".stage");
      return { x: card.offsetLeft + stage.offsetLeft, y: card.offsetTop + stage.offsetTop, w: stage.offsetWidth, h: stage.offsetHeight };
    });
  }

  function arrange(passed) {
    const card = cards[current], stage = stages[current], shape = shapes[card.dataset.shape];
    const age = calm.matches ? 10 : clock - changed;
    if (!isPlaced) {
      // They begin as one row of small beads.
      for (let i = 0; i < COUNT; i++) start.set([innerWidth / 2 + (i - 7.5) * 9, stage.y + stage.h / 2, 3, 3], i * 4);
      isPlaced = true;
      changed = clock + .15;
    }
    const share = smooth(age / 1.1);
    look.mood = mix(lookBefore.mood, +card.dataset.mood, share);
    look.corner = mix(lookBefore.corner, card.dataset.shape === "covers" ? 1 : 0, share);
    look.night = mix(lookBefore.night, card.dataset.shape === "moon" ? 1 : 0, share);
    for (let i = 0; i < COUNT; i++) {
      const to = shape(i, stage.w, stage.h, clock), k = i * 4;
      to[0] += stage.x; to[1] += stage.y - card.scrollTop;
      const away = Math.hypot(to[0] - pointer.x, (to[1] - pointer.y) * .6);
      const near = Math.exp(-away * away / 9000);
      to[1] -= near * 9; to[2] *= 1 + near * .06; to[3] *= 1 + near * .06;
      // One after the other they become beads, fly in a bow, and open to the new shape.
      const part = smooth((age - i * .03) / 1.2), flight = Math.sin(part * Math.PI);
      const dx = to[0] - start[k], dy = to[1] - start[k + 1], bead = 12 + 5 * Math.sin(i * .42);
      const side = .24 * flight;
      pieces[k] = mix(start[k], to[0], part) - dy * side;
      pieces[k + 1] = mix(start[k + 1], to[1], part) + dx * side;
      const small = smooth(flight * 1.7);
      pieces[k + 2] = mix(mix(start[k + 2], to[2], part), bead, small);
      pieces[k + 3] = mix(mix(start[k + 3], to[3], part), bead, small);
      curve[i] += (goal[i] - curve[i]) * (calm.matches ? 1 : 1 - Math.exp(-passed * (9 - Math.abs(i - 7.5) * .5)));
    }
    upload.set(pieces);
  }

  const back = painter(document.getElementById("silk"), backSource, false);
  const front = cards.length ? painter(document.getElementById("glass"), glassSource, true) : null;

  function frame(now) {
    requestAnimationFrame(frame);
    const gap = (now - last) / 1000, passed = Math.min(gap, .05);
    last = now;
    // Pages that are read stand still.
    if (document.hidden || (!cards.length && !dirty)) return;
    if (!calm.matches) clock += passed;
    if (cards.length) arrange(passed);
    if (gap > .028 && gap < .2) slowFrames += 1; else slowFrames = Math.max(slowFrames - .5, 0);
    if (slowFrames > 40 && quality > .7) { quality -= .2; slowFrames = 0; }
    const width = root.clientWidth, height = innerHeight;
    back?.paint(width, height, .5);
    front?.paint(width, height, Math.min(devicePixelRatio || 1, 2) * quality);
    root.classList.toggle("gl", !!back?.isReady);
    dirty = false;
  }

  addEventListener("pointermove", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; }, { passive: true });
  root.addEventListener("pointerleave", () => { pointer.x = pointer.y = -1e4; });
  measure();
  addEventListener("resize", measure);
  addEventListener("load", measure);
  document.fonts?.ready.then(measure);
  // There from the first moment, so that nothing flashes on the way from another page.
  back?.paint(root.clientWidth, innerHeight, .5);
  root.classList.toggle("gl", !!back?.isReady);
  requestAnimationFrame((now) => { last = now; requestAnimationFrame(frame); });
})();
