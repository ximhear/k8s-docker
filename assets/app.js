(() => {
  // 복사 버튼
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const text = b.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement('textarea');
      t.value = text; document.body.appendChild(t); t.select();
      document.execCommand('copy'); t.remove();
    }
    b.textContent = '복사됨 ✓'; b.classList.add('done');
    setTimeout(() => { b.textContent = '복사'; b.classList.remove('done'); }, 1400);
  });

  // 테마
  document.querySelector('.theme')?.addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light');
    try { localStorage.theme = light ? 'light' : 'dark'; } catch {}
  });

  // 검색 (홈에서만)
  const q = document.getElementById('q');
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) {
      if (q) { e.preventDefault(); q.focus(); q.select(); }
      else location.href = (document.querySelector('.brand').getAttribute('href')) + '#search';
    }
    if (e.key === 'Escape' && q && document.activeElement === q) { q.value = ''; apply(); q.blur(); }
  });
  if (!q) return;

  const cards = [...document.querySelectorAll('[data-search]')];
  const sections = [...document.querySelectorAll('.tool-sec')];
  const count = document.getElementById('count');
  const empty = document.getElementById('empty');
  let filter = 'all';

  // 한글 동의어 몇 개: 사용자가 떠올리는 단어 → 명령어 안 단어
  const alias = { 로그: 'logs', 접속: 'exec', 들어가: 'exec', 삭제: 'rm delete', 지우: 'rm delete prune', 배포: 'apply deployment rollout', 롤백: 'undo rollout', 포트: 'port', 재시작: 'restart', 정리: 'prune', 빌드: 'build' };

  function apply() {
    const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const c of cards) {
      const tool = c.classList.contains('docker') ? 'docker' : c.classList.contains('kubectl') ? 'kubectl' : 'recipes';
      const s = c.dataset.search;
      const okTool = filter === 'all' || filter === tool;
      const okText = terms.every((t) => s.includes(t) || (alias[t] || '').split(' ').some((a) => a && s.includes(a)));
      const ok = okTool && okText;
      c.hidden = !ok;
      if (ok) shown++;
    }
    for (const sec of sections) {
      sec.querySelectorAll('.cat').forEach((cat) => (cat.hidden = !cat.querySelector('[data-search]:not([hidden])')));
      sec.hidden = !sec.querySelector('[data-search]:not([hidden])');
      const nav = sec.querySelector('.cat-nav'); if (nav) nav.hidden = terms.length > 0;
    }
    count.textContent = terms.length || filter !== 'all' ? `${shown}개` : '';
    empty.hidden = shown > 0;
    const url = new URL(location);
    terms.length ? url.searchParams.set('q', q.value.trim()) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }

  q.addEventListener('input', apply);
  document.querySelectorAll('.filters button').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('.filters button').forEach((x) => x.classList.toggle('on', x === b));
      filter = b.dataset.f; apply();
    })
  );
  const init = new URLSearchParams(location.search).get('q');
  if (init) { q.value = init; apply(); }
  if (location.hash === '#search') q.focus();
})();
