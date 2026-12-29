// The lint lives behind the pocket's hem. The d-pad and buttons drive it.
{
  const lint = document.getElementById('lint');
  const eyes = document.getElementById('eyes');
  const pawn = document.getElementById('pawn');
  const track = lint.parentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PEEK = 0.68; // how much of the lint shows when it's resting
  const held = new Set();
  let x = 0.7, vx = 0, y = PEEK, vy = 0;
  let hideUntil = 0, look = { x: 0, y: 0 }, blinkAt = 2500, last = 0, running = false;

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  function draw(now) {
    const size = lint.offsetWidth;
    const room = track.offsetWidth - size;
    lint.style.transform = `translate(${x * room}px, ${-y * size}px)`;
    const gap = Math.abs(x * room + size / 2 - pawn.offsetLeft - pawn.offsetWidth / 2);
    pawn.classList.toggle('bumped', y > 0.3 && gap < size * 0.55);
    const blink = !calm && now > blinkAt && now < blinkAt + 130;
    if (now > blinkAt + 130) blinkAt = now + 2000 + Math.random() * 3500;
    eyes.setAttribute('transform', `translate(${look.x} ${look.y + (blink ? -14.4 : 0)}) scale(1 ${blink ? 0.1 : 1})`);
  }

  function step(now) {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;

    const push = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
    vx += (push * 0.95 - vx) * Math.min(1, dt * 10);
    x += vx * dt;
    if (x < 0 || x > 1) { x = clamp(x, 0, 1); vx = 0; }

    const rest = now < hideUntil || held.has('down') ? -0.1 : held.has('up') ? 0.92 : PEEK;
    if (y > rest + 0.02 && vy !== 0 || vy > 0) {
      vy -= 6.5 * dt;
      y += vy * dt;
      if (vy < 0 && y <= rest) { y = rest; vy = 0; }
    } else {
      y += (rest - y) * Math.min(1, dt * 13);
    }

    if (push) look = { x: push * 9, y: 0 };
    draw(now);
    if (running) requestAnimationFrame(step);
  }

  const jump = () => { if (vy === 0 && y > 0.4) vy = 2.3; };
  const visor = () => lint.classList.toggle('bare');

  function poke() {
    hideUntil = performance.now() + 420;
    setTimeout(() => { x = (x + 0.3 + Math.random() * 0.4) % 1; }, 330);
  }

  lint.addEventListener('click', poke);

  for (const b of document.querySelectorAll('[data-key]')) {
    const key = b.dataset.key;
    const on = () => { b.classList.add('down'); key === 'jump' ? jump() : key === 'visor' ? visor() : held.add(key); };
    const off = () => { b.classList.remove('down'); held.delete(key); };
    b.addEventListener('pointerdown', on);
    for (const e of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) b.addEventListener(e, off);
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); on(); }
    });
    b.addEventListener('keyup', off);
  }

  addEventListener('pointermove', e => {
    const r = lint.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.4);
    const d = Math.hypot(dx, dy) || 1, reach = Math.min(9, d / 20);
    look = { x: dx / d * reach, y: dy / d * reach };
  });

  // Only animate while the lint is on screen.
  const watch = new IntersectionObserver(([entry]) => {
    const was = running;
    running = entry.isIntersecting;
    if (running && !was) requestAnimationFrame(step);
  });
  watch.observe(track);
}
