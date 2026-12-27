(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* activities: choosing a station closes the wheel in colour and opens it on that station */
  const pick = $('#pick');
  if (pick) {
    const petals = pick.querySelector('.petals'), names = $$('.names button'); let job = 0;
    names.forEach(b => b.addEventListener('click', async () => {
      const mine = ++job, img = pick.querySelector(`img[data-k="${b.dataset.k}"]`);
      names.forEach(x => x.setAttribute('aria-pressed', x === b));
      pick.style.setProperty('--c', b.dataset.bg); dispatchEvent(new Event('tint')); img.loading = 'eager';
      if (!calm) { petals.classList.add('full'); await new Promise(r => setTimeout(r, 560)); }
      if (img.decode) await img.decode().catch(() => {});
      if (mine !== job) return;
      pick.querySelectorAll('.media img').forEach(i => i.classList.toggle('on', i === img));
      petals.classList.remove('full');
    }));
  }

  /* contact: the sentence on screen is the message; nothing is stored or sent from here */
  const note = $('#note');
  if (note) {
    const write = () => {
      const f = note.elements;
      const t = `היי שקד, אנחנו ${f.who.value} ומחפשים ${f.what.value} עבור ${f.size.value}. הכי חשוב לנו ${f.goal.value}.`;
      $('#send').href = 'https://wa.me/972542301160?text=' + encodeURIComponent(t);
    };
    note.addEventListener('change', write); addEventListener('pageshow', write); write();
    note.addEventListener('submit', e => e.preventDefault());
  }

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rise').forEach(e => io.observe(e));
})();
