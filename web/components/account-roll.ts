type Point = { x: number; y: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const translate = (x: number, y: number) => `translate(${x}px,${y}px)`;

// Each flight starts with zero vertical velocity. The return samples the
// very same trajectory in reverse, including the short second contact.
function trajectory(edges: Point[], radius: number, stop: number, time: number) {
  const count = edges.length - 1;
  const interval = 1.32 / (count - 1);
  const gravity = 3200;
  const start = edges[0].x - radius * 1.65;
  const step = edges[1].x - edges[0].x;
  const speed = step / interval;
  const launch = .32;
  const t = time - launch;
  const i = Math.min(count - 1, Math.max(0, Math.floor(t / interval)));
  const age = t - i * interval;
  const a = edges[i], b = edges[i + 1];
  const drop = b.y - a.y;
  const fall = Math.sqrt(2 * drop / gravity);
  const impact = age - fall;
  const bounce = Math.max(0, gravity * impact * (.17 * fall - impact / 2));
  const floor = age <= 0 ? a.y : b.y;
  let x = a.x + speed * age;
  if (age < 0) {
    const u = clamp(time / launch);
    x = start + (a.x - start) * u;
  } else if (i === count - 1) {
    // Constant rolling resistance on stone, with a slight recoil at the vase.
    const travel = stop - a.x;
    const flight = Math.min(speed * fall, travel * .64);
    const u = clamp((age - fall) / (1.04 - fall));
    x = a.x + flight * clamp(age / fall) + (travel - flight) * (1.92 * u - .92 * u * u);
    if (age > 1.04) x -= 1.5 * Math.sin(Math.PI * clamp((age - 1.04) / .12));
  }
  const dip = i + 1 < count ? 2 * Math.sin(Math.PI * clamp(impact / .16)) : 0;
  const y = age <= 0 ? a.y : impact < 0 ? a.y + gravity * age ** 2 / 2 : floor - bounce + dip;
  return { x, y, floor, i, dip, start };
}

// Round each lip and let the unsupported length bow out in front of the brass.
function threadPath(edges: Point[], knob: number, half: number, center: number, y: number) {
  const first = edges[0];
  const neck = first.x + knob * .29;
  const tip = y - 2;
  let d = `M${neck} ${half}`;
  if (y < half) {
    const lift = clamp((half - y) / half);
    const top = half - (half + 2) * lift;
    const lip = neck + (first.x + 1 - neck) * lift;
    d += `Q${neck - 1} ${top} ${lip} ${top}`;
    return d + `Q${(lip + center) / 2} ${top + 1.8} ${center} ${tip}`;
  }

  let left = neck;
  for (let j = 1; j < edges.length; j++) {
    const bottom = edges[j].y - 1.6;
    const start = j === 1 ? half : Math.min(tip, edges[j - 1].y + 4);
    const end = Math.min(tip, bottom);
    const bend = Math.min(5, Math.max(0, (center - left) / 2), Math.max(0, (end - start) / 3));
    const foot = left + bend;
    const across = edges[j].x;
    const next = j < edges.length - 1 && tip > bottom && center >= across;
    const reach = next ? across : center;
    const turn = next ? Math.min(5, tip - bottom, Math.max(0, (reach - foot) / 2)) : 0;
    d += `C${left + 5} ${start + (end - start) * .36} ${left - 2} ${end - 2 * bend} ${left} ${end - bend}`;
    d += `Q${left} ${end} ${foot} ${end}`;
    const length = reach - turn - foot;
    const waves = Math.max(1, Math.round(length / 85));
    for (let k = 0; k < waves; k++) {
      const w = length / waves;
      d += `c${w * .33} 1.3 ${w * .7} -1.1 ${w} 0`;
    }
    if (!next) break;
    left = reach + Math.min(knob * .25, turn * 1.6);
    d += `Q${left} ${end} ${left} ${end + turn}`;
  }
  return d;
}

export function mountString(room: HTMLElement, pictures: string[]) {
  const bench = room.querySelector<HTMLElement>(".account-bench")!;
  const rows = Array.from(bench.querySelectorAll<HTMLAnchorElement>("nav a"));
  const ball = bench.querySelector<HTMLButtonElement>(".account-ball")!;
  const cotton = ball.querySelector("i")!;
  const winding = ball.querySelector("span")!;
  const shadow = bench.querySelector<HTMLElement>(".account-shadow")!;
  const vase = bench.querySelector<HTMLElement>(".object")!;
  const tie = bench.querySelector<SVGGElement>(".account-tie")!;
  const cord = bench.querySelector<SVGPathElement>(".account-cord")!;
  const support = bench.querySelector<SVGPatternElement>(".account-support")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 2.8;
  let edges: Point[], radius: number, stop: number, knob: number;
  let time = 0, direction = 0, arrival = 0, last = 0, frame = 0, sliding = 0;
  let ready = false;

  function draw() {
    const { x, y, floor, i, dip, start } = trajectory(edges, radius, stop, time);
    const progress = clamp((x - start) / (stop - start));
    const scale = 1 - .09 * progress;
    const r = radius * scale;
    const lead = start - radius * .45;
    const entry = lead * (1 - arrival) ** 3 - 3 * Math.sin(Math.PI * arrival) ** 4;
    const shift = rows.map(row => new DOMMatrix(getComputedStyle(row).transform).m41);
    const center = x - entry + shift[i] * (1 - clamp((x - edges[i].x) / radius));
    const angle = progress ? -(stop - start) * Math.log(scale) / (.09 * radius) : -entry / radius;
    ball.style.transform = translate(center, y - r + 1.5) + " translate(-50%,-50%)";
    winding.style.scale = String(scale);
    cotton.style.transform = `rotate(${angle}rad)`;
    const height = clamp((floor - y) / edges[1].y);
    shadow.style.transform = translate(center + 3 + 8 * height, floor) +
      ` translate(-50%,-50%) scale(${.9 + height * .4},${.17 + height * .06})`;
    // Wider and lighter the higher the ball is.
    shadow.style.opacity = String(.5 - height * .34);
    rows.forEach((row, j) => {
      row.style.translate = `0 ${j === i + 1 ? dip : 0}px`;
    });

    const lips = edges.map((edge, j) => ({
      x: edge.x + (shift[j] ?? 0),
      y: edge.y + (j === i + 1 && j < rows.length ? dip : 0),
    }));
    tie.style.transform = translate(lips[0].x + knob * .29, edges[1].y / 2) + ` scale(${knob / 33})`;
    cord.setAttribute("d", threadPath(lips, knob, edges[1].y / 2, center, y));
  }

  function measure() {
    const rect = bench.getBoundingClientRect();
    const pot = vase.getBoundingClientRect();
    radius = cotton.offsetWidth / 2;
    knob = rows[0].getBoundingClientRect().height * .46;
    edges = rows.map(row => ({
      x: row.getBoundingClientRect().width - knob,
      y: row.offsetTop,
    }));
    support.setAttribute("height", String(rect.height / rows.length));
    edges.push({ x: pot.left - rect.left, y: rect.height });
    stop = pot.left - rect.left + pot.width * .2 - radius * .91;
    if (ready) draw();
  }

  function tick(now: number) {
    frame = 0;
    const elapsed = last ? (now - last) / 1000 : 0;
    last = now;
    arrival = clamp(arrival + elapsed / .6);
    if (arrival === 1) time = duration * clamp((time + elapsed * direction) / duration);
    if ((time === 0 && direction < 0) || (time === duration && direction > 0)) direction = 0;
    draw();
    if (direction || arrival < 1 || now < sliding) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function roll() {
    if (!ready) return;
    direction = direction > 0 || (!direction && time > 0) ? -duration / 1.2 : 1;
    if (motion.matches) settle();
    else wake();
  }
  function settle() {
    if (!motion.matches) return;
    arrival = 1;
    if (direction) time = direction > 0 ? duration : 0;
    direction = 0;
    draw();
  }
  function instantSlide() {
    if (motion.matches && ready) draw();
  }
  const instantEvents = ["focusin", "focusout", "pointerover", "pointerout", "pointerup", "pointerdown"];
  function slide(event: TransitionEvent) {
    if (!ready || !(event.target instanceof HTMLAnchorElement)) return;
    sliding = performance.now() + 200;
    wake();
  }
  const resize = new ResizeObserver(measure);
  [bench, vase, cotton, ...rows].forEach(el => resize.observe(el));
  // Keep real links in the tab order during decoding. The fallback deliberately
  // drops image filters so missing alpha silhouettes cannot shadow the labels.
  let disposed = false, decoded = false, revealed = false;
  let fade = 0;
  const loader = new MutationObserver(begin);
  function begin() {
    if (disposed || revealed || !decoded || document.querySelector(".page-loader")) return;
    revealed = true;
    loader.disconnect();
    measure();
    draw();
    ball.style.visibility = "visible";
    bench.dataset.visible = "";
    fade = window.setTimeout(() => {
      ready = true;
      if (motion.matches) settle();
      else wake();
    }, motion.matches ? 0 : 200);
  }
  const deadline = window.setTimeout(() => {
    if (disposed) return;
    bench.dataset.fallback = "";
    decoded = true;
    begin();
  }, 2500);
  loader.observe(document.body, { childList: true, subtree: true });
  Promise.all(pictures.map(src => {
    const image = new Image();
    image.src = src;
    return image.decode();
  })).then(() => {
    if (disposed) return;
    clearTimeout(deadline);
    decoded = true;
    delete bench.dataset.fallback;
    begin();
  }).catch(() => { /* Reveal the available pictures at the deadline. */ });
  ball.addEventListener("click", roll);
  bench.addEventListener("transitionrun", slide);
  instantEvents.forEach(event => bench.addEventListener(event, instantSlide));
  motion.addEventListener("change", settle);
  return () => {
    disposed = true;
    clearTimeout(deadline);
    clearTimeout(fade);
    cancelAnimationFrame(frame);
    resize.disconnect();
    loader.disconnect();
    ball.removeEventListener("click", roll);
    bench.removeEventListener("transitionrun", slide);
    instantEvents.forEach(event => bench.removeEventListener(event, instantSlide));
    motion.removeEventListener("change", settle);
  };
}
