// 화면 테마 전환, 결함 재현 버튼, 현재 위치 표시
{
  const root = document.documentElement;
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const label = () => document.querySelectorAll('.theme').forEach(b => { b.textContent = isDark() ? '밝게' : '어둡게'; b.setAttribute('aria-label', isDark() ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'); });
  label();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label);

  document.querySelectorAll('.shots:not(.still)').forEach(box => {
    const figures = [...box.querySelectorAll('figure')];
    const bar = document.createElement('div');
    bar.className = 'pick';
    const show = i => {
      figures.forEach((f, k) => f.classList.toggle('off', k !== i));
      [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    };
    ['검색 직후', '늦은 응답 도착 후'].forEach((text, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', () => show(i));
      bar.append(b);
    });
    box.classList.add('live');
    box.before(bar);
    show(0);
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.theme')) return;
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    label();
  });

  const links = [...document.querySelectorAll('.topbar a[href^="#"]')];
  if (links.length) {
    const seen = new IntersectionObserver(items => items.forEach(x => {
      if (x.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + x.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-30% 0px -60% 0px' });
    links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) seen.observe(t); });
  }
}
