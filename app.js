(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const track = $('#track'), stage = $('#stage'), wheel = $('#wheel'), ground = $('#ground'), petals = $('#petals');
  const panels = $$('.panel'), media = $$('#media > *'), switches = $$('.switch'), hero = panels[0];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HERO_REEL = ['flag', 'pipes', 'balance'];   // what plays in the wheel before anyone scrolls
  const SCREEN = '#15171c';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let on = true, idx = 0, reel = 0, shown = 'flag', inView = true, job = 0;

  /* pictures: loaded only when they are about to be needed */
  const get = k => media.find(m => m.dataset.k === k);
  const load = k => { const m = get(k); if (m && m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; } return m; };
  const playState = () => media.forEach(m => {
    if (m.tagName !== 'VIDEO') return;
    if (on && inView && !calm && m.dataset.k === shown) { load(shown); m.play().catch(() => {}); } else m.pause();
  });

  /* the world changes colour as a circle that grows from a point */
  let base = null;
  function paint(color, x, y) {
    if (color === base) return;
    base = color;
    const i = document.createElement('i');
    i.style.background = color; ground.append(i);
    const done = () => { while (ground.firstChild !== i && i.parentNode) ground.firstChild.remove(); };
    if (calm || x == null) return done();
    const r = Math.hypot(Math.max(x, stage.clientWidth - x), Math.max(y, stage.clientHeight - y));
    i.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }],
      { duration: 820, easing: 'cubic-bezier(.5,.05,.2,1)' }).finished.then(done, done);
  }
  const middle = el => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; };

  /* the wedges fill with the logo's colours, the picture is changed behind them, they open again */
  async function change(k, force) {
    if (k === shown && !force) return;
    const mine = ++job; shown = k; const m = load(k);
    if (!calm) { petals.classList.add('full'); await wait(600); if (mine !== job) return; }
    if (m.tagName === 'IMG' && m.decode) await Promise.race([m.decode().catch(() => {}), wait(900)]);
    if (mine !== job) return;
    media.forEach(x => x.classList.toggle('on', x === m));
    playState(); petals.classList.remove('full');
  }

  function dress(from) {
    const p = panels[idx], bg = on ? p.dataset.bg : SCREEN;
    stage.classList.toggle('off', !on);
    stage.classList.toggle('dark', !on || p.dataset.fg === 'paper');
    paint(bg, ...(from ? middle(from) : []));
    stage.dataset.bar = bg; dispatchEvent(new Event('tint'));
    switches.forEach(s => s.setAttribute('aria-checked', on));
  }
  function flip(next, from) {
    on = next; dress(from);
    if (on) change(shown, true); else { job++; petals.classList.remove('full'); }
    playState();
  }
  let touched = false;
  switches.forEach(s => s.addEventListener('click', () => { touched = true; flip(!on, s); }));

  function go(i) {
    if (i === idx) return;
    idx = i;
    panels.forEach((p, n) => { p.classList.toggle('on', n === i); p.inert = n !== i && n === 0; });
    stage.classList.toggle('away', i > 0);
    dress(wheel); change(panels[i].dataset.media);
    if (panels[i + 1]) load(panels[i + 1].dataset.media);
  }

  /* scroll turns the wheel by one wedge, from the opening to the activities */
  const LAST = panels.length - 1;
  const step = () => (track.offsetHeight - stage.offsetHeight) / LAST;
  const topOf = i => track.offsetTop + step() * i;
  let angle = calm ? 0 : -60, aim = 0, raf = 0;
  const turn = () => {
    angle += (aim - angle) * .11;
    if (Math.abs(aim - angle) < .05) angle = aim;
    wheel.style.setProperty('--a', angle.toFixed(2) + 'deg');
    raf = angle === aim ? 0 : requestAnimationFrame(turn);
  };
  const spin = () => { if (!raf) raf = requestAnimationFrame(turn); };
  const read = () => {
    const f = Math.max(0, Math.min(LAST, (scrollY - track.offsetTop) / step()));
    go(Math.round(f));
    if (!calm) { aim = f * 60; spin(); }
  };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read);
  const scrollToStation = i => scrollTo({ top: topOf(i), behavior: calm ? 'auto' : 'smooth' });

  $$('a[href="#stations"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollToStation(1); }));

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; playState(); }).observe(stage);

  /* before the first scroll the wheel shows three stations in turn; the switch stops it */
  if (!calm) setInterval(() => {
    if (idx === 0 && on && inView && !document.hidden) change(HERO_REEL[++reel % HERO_REEL.length]);
  }, 5600);

  /* opening: the screen is off for a moment, then the switch goes over by itself */
  const s0 = $('.title .switch');
  let seen = false; try { seen = sessionStorage.getItem('opened'); sessionStorage.setItem('opened', 1); } catch {}
  if (calm || seen || scrollY > 40) { dress(); playState(); read(); }
  else {
    on = false; dress(); aim = -60; angle = -60; wheel.style.setProperty('--a', '-60deg');
    setTimeout(() => { if (!touched) flip(true, s0); }, 1700);
    setTimeout(() => { if (idx === 0) { aim = 0; spin(); } }, 1750);
  }
  setTimeout(() => { load('pipes').preload = 'auto'; load('balance'); }, 2600);

  /* one voice at a time */
  const players = $$('.say video, .tv video, audio');
  players.forEach(p => p.addEventListener('play', () => players.forEach(o => { if (o !== p) o.pause(); })));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach(e => io.observe(e));
})();
