/* phone bar and menu, shared by every page */
(() => {
  const bar = document.querySelector('.mbar'), menu = document.querySelector('#menu'), open = document.querySelector('#openmenu');
  open.addEventListener('click', () => { menu.showModal(); open.setAttribute('aria-expanded', 'true'); });
  menu.addEventListener('close', () => open.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', e => { if (e.target.closest('a,button')) menu.close(); });
  matchMedia('(min-width:821px)').addEventListener('change', e => { if (e.matches) menu.close(); });

  /* the bar takes the colour of whatever section is under it */
  const parts = [...document.querySelectorAll('.stage,main>section:not(.track),footer')]; let last = '', due = 0;
  const tint = () => {
    due = 0;
    const s = parts.find(p => { const r = p.getBoundingClientRect(); return r.top <= 32 && r.bottom > 32; }) || parts[0];
    let c = s.dataset.bar || (s.id === 'pick' && s.style.getPropertyValue('--c')) || getComputedStyle(s).backgroundColor;
    if (c === 'rgba(0, 0, 0, 0)') c = '#fff';
    if (c === last) return;
    last = c; bar.style.backgroundColor = c;
    const probe = document.createElement('i'); probe.style.color = c; bar.append(probe);
    const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number); probe.remove();
    bar.classList.toggle('dark', r * .3 + g * .59 + b * .11 < 100);
    bar.classList.toggle('tinted', c !== '#fff' && c !== '#ffffff' && c !== 'rgb(255, 255, 255)');
  };
  const ask = () => { if (!due) due = requestAnimationFrame(tint); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('tint', ask); tint();
})();
