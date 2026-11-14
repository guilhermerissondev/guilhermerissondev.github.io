(() => {
 'use strict';
 const root = document.documentElement;
 const overlay = document.getElementById('portfolio-intro');
 if (!overlay || !root.classList.contains('intro-pending')) { overlay?.remove(); return; }
 const quiet = matchMedia('(prefers-reduced-motion: reduce)');
 const track = overlay.querySelector('.opening-track');
 // Every timing below is in intro seconds; this single rate scales the whole opening.
 const INTRO_RATE = 1.1 / .9;
 const PASS_SPEED = .58 * 1.2 * 1.2;
 // The slow pass hands over to the spin just after Optimal has crossed the centre.
 const PASS_DURATION = 2.25 / PASS_SPEED;
 const SPIN_DURATION = 1.25;
 // End on Optimal after exactly one additional, fast pass through the three projects.
 const SPIN_ACCELERATION = 3 * (5.35 - PASS_SPEED * (PASS_DURATION + SPIN_DURATION)) / SPIN_DURATION ** 3;
 // The second pass is never seen sharp: it enters already blurred, ready for the spin.
 const ECHO_BLUR = 6;
 const TYPE_LEAD = .15, CARET_BLINK = .42;
 const scene = overlay.querySelector('.opening-scene');
 const hook = overlay.querySelector('.opening-hook');
 const skip = overlay.querySelector('.opening-skip');
 const stack = overlay.querySelector('.opening-stack');
 let stackManual = false, stackTarget = 0;
 stack.addEventListener('pointerdown', () => { stackManual = true; }, { passive: true });
 stack.addEventListener('wheel', () => { stackManual = true; }, { passive: true });
 const originals = [...track.children];
 const background = [...document.querySelectorAll('body > header, body > main, body > footer')];
 const previousFocus = document.activeElement;
 const inertBefore = background.map(el => el.inert);
 background.forEach(el => { el.inert = true; });
 let frame = 0, started = 0, elapsed = 0, previous = 0, done = false, played = true;
 let distance = 0, cardWidth = 0, gap = 0, curved = false;
 const animations = [];
 // The stack is typed out as if at a keyboard: one keystroke per character, slightly uneven.
 const caret = document.createElement('span'); caret.className = 'opening-caret'; caret.setAttribute('aria-hidden', 'true');
 // It keeps the carousel's beat: an equal share of the list per screen of the slow pass,
 // and the last key lands on the frame the spin starts.
 const keys = [], weights = [];
 const items = [...stack.querySelectorAll('li')];
 const perScreen = Math.ceil(items.length / originals.length), beat = PASS_DURATION / originals.length;
 let typed = 0;
 items.forEach((item, n) => {
  const label = item.textContent, written = document.createElement('span'), rest = document.createElement('span');
  const screen = Math.floor(n / perScreen);
  rest.className = 'opening-untyped'; rest.textContent = label;
  item.replaceChildren(written, rest);
  for (let c = 0; c < label.length; c++) {
   // A short pause before each technology.
   weights[screen] = (weights[screen] ?? 0) + (c ? .6 + ((n * 7 + c * 13) % 10) * .08 : n % perScreen ? 3 : 0);
   keys.push({ at: weights[screen], screen, written, rest, label, length: c + 1 });
  }
 });
 keys.forEach(key => { key.at = key.screen * beat + TYPE_LEAD + key.at / weights[key.screen] * (beat - TYPE_LEAD); });
 keys[0].written.after(caret);
 function type(t) {
  // The caret holds while keys land and starts blinking on the frame the spin starts.
  caret.style.opacity = typed < keys.length || Math.floor((t - PASS_DURATION) / CARET_BLINK) % 2 === 0 ? '1' : '0';
  if (typed === keys.length || keys[typed].at > t) return;
  while (typed < keys.length && keys[typed].at <= t) {
   const key = keys[typed++];
   key.written.textContent = key.label.slice(0, key.length);
   key.rest.textContent = key.label.slice(key.length);
   key.written.after(caret);
  }
  stackTarget = Math.max(0, Math.min(stack.scrollWidth - stack.clientWidth, caret.offsetLeft - stack.clientWidth * .7));
 }
 // The fast pass runs on its own layer, a copy of the three screens placed after the originals.
 const echo = track.cloneNode(true);
 track.before(echo);
 const cards = [...originals, ...echo.children];
 const surfaces = cards.map((card, i) => {
  const surface = document.createElement('div'); surface.className = 'opening-surface';
  const strips = Array.from({ length: 25 }, () => {
   const strip = document.createElement('div'); strip.className = 'opening-strip'; surface.append(strip); return strip;
  });
  card.append(surface);
  return { strips, image: originals[i % originals.length].querySelector('img') };
 });
 function buildSurfaces() {
  surfaces.forEach(({ strips, image }, i) => {
   const w = cards[i].offsetWidth, h = cards[i].offsetHeight - 40;
   const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
   const iw = image.naturalWidth * scale, ih = image.naturalHeight * scale;
   const radius = w / .9, segment = w / strips.length;
   strips.forEach((strip, j) => {
    const angle = ((j + .5) / strips.length - .5) * .9;
    strip.style.width = `${segment + 1}px`; strip.style.height = `${h}px`;
    strip.style.transform = `translate3d(${radius * Math.sin(angle) - segment / 2}px,0,${radius * (Math.cos(angle) - Math.cos(.45))}px) rotateY(${angle * 180 / Math.PI}deg)`;
    strip.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
    strip.style.backgroundSize = `${iw}px ${ih}px`;
    strip.style.backgroundPosition = `${-(iw - w) / 2 - j * segment}px 0`;
   });
  });
  curved = true;
 }
 // The opening ends on the hero, even when a reload restored a scrolled position under it.
 function toTop() { try { scrollTo({ top: 0, behavior: 'instant' }); } catch { scrollTo(0, 0); } }
 function release() {
  toTop();
  root.classList.add('intro-released');
  background.forEach((el, i) => { el.inert = inertBefore[i]; });
  dispatchEvent(new Event('portfolio:intro-ready'));
 }
 function finish() {
  if (done) return;
  done = true; cancelAnimationFrame(frame); clearTimeout(window.portfolioIntroFallback);
  animations.forEach(a => a.cancel());
  const focused = document.activeElement === skip;
  if (played) toTop();
  root.classList.remove('intro-pending'); root.classList.remove('intro-released');
  background.forEach((el, i) => { el.inert = inertBefore[i]; });
  overlay.remove();
  try { if (played) sessionStorage.setItem('portfolio-intro-seen', '1'); } catch {}
  removeEventListener('resize', measure);
  document.removeEventListener('visibilitychange', visibility);
  document.removeEventListener('keydown', escape);
  quiet.removeEventListener('change', preference);
  removeEventListener('portfolio:intro-timeout', finish);
  dispatchEvent(new Event('portfolio:intro-ready'));
  if (focused) {
   const destination = previousFocus !== document.body && previousFocus?.isConnected ? previousFocus : document.querySelector('.top a');
   destination?.focus({ preventScroll: true });
  }
 }
 function paint(position, speed = 0) {
  cards.forEach((card, i) => {
   // Six screens in a row, so none has to jump back across the frame.
   const slot = i - position;
   const x = slot * gap;
   // Smooth curves avoid a depth/rotation kink as a screen crosses the centre.
   const depth = -(Math.sqrt(slot * slot + .16) - .4) * (innerWidth < 700 ? 75 : 115);
   const tilt = -38 * Math.tanh(slot * .63);
   card.style.transform = `translate3d(calc(-50% + ${x}px), -50%, ${depth}px) rotateY(${tilt}deg)`;
   const edge = Math.max(0, Math.min(1, (3 - Math.abs(slot)) / .5));
   card.style.opacity = String(edge * edge * (3 - 2 * edge));
   card.style.visibility = edge ? 'visible' : 'hidden';
   card.style.zIndex = String(100 - Math.round(Math.abs(slot) * 10));
  });
  const blur = Math.max(0, Math.min((speed - PASS_SPEED) * 3.5, 10));
  track.style.filter = blur ? `blur(${blur}px)` : 'none';
  echo.style.filter = `blur(${Math.max(blur, ECHO_BLUR)}px)`;
  // The layer holding the screen nearest the centre goes on top, so the last sharp
  // screen leaves behind the first blurred one instead of sliding over it.
  echo.style.zIndex = position > originals.length - .5 ? '1' : '';
 }

 function measure() { cardWidth = originals[0].offsetWidth; gap = cardWidth * 1.06; if (curved) buildSurfaces(); paint(distance); }
 function escape(event) { if (event.key === 'Escape') finish(); }
 function preference() { if (quiet.matches) finish(); }
 function visibility() { previous = 0; }
 async function transition() {
  if (done) return;
  // Dissolve the blurred carousel into the real page while its original entrance starts.
  release();
  const exit = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
   duration: 850 / INTRO_RATE, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'
  });
  const drift = [echo, track].map(layer => layer.animate([
   { transform: 'translateX(0)', filter: getComputedStyle(layer).filter },
   { transform: 'translateX(-7%)', filter: 'blur(18px)' }
  ], { duration: 850 / INTRO_RATE, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }));
  animations.push(exit, ...drift);
  try { await exit.finished; finish(); } catch { finish(); }
 }
 function tick(now) {
  if (done) return;
  if (!document.hidden) {
   if (previous) elapsed += Math.min(now - previous, 80);
   const t = elapsed * INTRO_RATE / 1000;
   type(t);
   // Narrow screens follow the caret; touch takes over immediately.
   if (!stackManual) stack.scrollLeft += (stackTarget - stack.scrollLeft) * .16;
   const accelerating = Math.max(0, t - PASS_DURATION);
   const speed = PASS_SPEED + SPIN_ACCELERATION * accelerating * accelerating;
   distance = PASS_SPEED * Math.min(t, PASS_DURATION) + PASS_SPEED * accelerating + (SPIN_ACCELERATION / 3) * accelerating ** 3;
   paint(distance, speed);
   if (t >= PASS_DURATION + SPIN_DURATION) { transition(); return; }
  }
  previous = now; frame = requestAnimationFrame(tick);
 }
 skip.addEventListener('click', finish);
 document.addEventListener('keydown', escape);
 document.addEventListener('visibilitychange', visibility);
 quiet.addEventListener('change', preference);
 addEventListener('resize', measure);
 addEventListener('portfolio:intro-timeout', finish);
 measure();
 // Start only with decoded screenshots. A slow connection gets the portfolio directly,
 // and the opening stays due for the next visit of the session.
 const imagesReady = Promise.all(originals.map(card => card.querySelector('img').decode()));
 Promise.race([imagesReady.then(() => true, () => false), new Promise(resolve => setTimeout(() => resolve(false), 1600))])
  .then(ready => {
   if (done) return;
   if (!ready || quiet.matches) { played = ready; finish(); return; }
   buildSurfaces();
   // The hook, the scene and the stack stay hidden until the curved screens exist,
   // then arrive together over half a beat.
   overlay.classList.add('is-ready');
   const entrance = { duration: beat / 2 * 1000 / INTRO_RATE, easing: 'cubic-bezier(.22,1,.36,1)' };
   animations.push(
    scene.animate([{ opacity: 0 }, { opacity: 1 }], entrance),
    hook.animate([
     { opacity: 0, transform: 'translateY(.25em)', filter: 'blur(8px)' },
     { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' }
    ], entrance)
   );
   started = performance.now(); previous = started; frame = requestAnimationFrame(tick);
  });
})();
