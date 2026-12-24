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
    const spots = links.map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(x => x[1]);
    const top = document.querySelector('.totop');
    const nav = document.querySelector('.topbar nav');
    const cut = () => nav.classList.toggle('cut', nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
    nav.addEventListener('scroll', cut, { passive: true });
    addEventListener('resize', cut);
    cut();
    let last;
    const mark = () => {
      const end = scrollY > 20 && innerHeight + scrollY >= root.scrollHeight - 2;
      let now = spots[0];
      if (end) now = spots[spots.length - 1];
      else if (scrollY > 20) spots.forEach(x => { if (x[1].getBoundingClientRect().top < innerHeight * .35) now = x; });
      if (top) top.classList.toggle('off', scrollY < innerHeight * .6);
      if (now !== last) {
        last = now;
        nav.scrollTo({ left: now[0].getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft - nav.clientWidth / 2 + now[0].offsetWidth / 2, behavior: 'smooth' });
      }
      spots.forEach(x => x === now ? x[0].setAttribute('aria-current', 'true') : x[0].removeAttribute('aria-current'));
    };
    addEventListener('scroll', mark, { passive: true });
    addEventListener('resize', mark);
    mark();
  }

  // 아래로 내릴 때 내용이 차례로 나타나는 효과. 움직임 줄이기 설정이면 쓰지 않습니다.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(items => items.forEach(x => {
      if (!x.isIntersecting && x.boundingClientRect.top > 0) return;
      x.target.classList.remove('wait');
      io.unobserve(x.target);
    }), { threshold: .05 });
    [...document.querySelectorAll('main .band > .in > *')].filter(b => b.getBoundingClientRect().top >= innerHeight).forEach(b => { b.classList.add('rise', 'wait'); io.observe(b); });
  }
  addEventListener('beforeprint', () => document.querySelectorAll('details').forEach(d => { d.open = true; }));
}
