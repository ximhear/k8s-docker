// 의존성 없는 정적 사이트 생성기: node build.mjs → dist/
import { mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { docker } from './content/docker.mjs';
import { kubectl } from './content/kubectl.mjs';
import { recipes } from './content/recipes.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const SITE = 'k8s·Docker 명령어 레퍼런스';

const TOOLS = {
  docker: { label: 'Docker', items: docker, color: 'docker' },
  kubectl: { label: 'Kubernetes', items: kubectl, color: 'k8s' },
};

// ---------- helpers ----------
const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 인라인 `code` 와 **굵게** 만 지원하는 아주 작은 마크업
const md = (s = '') =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

const dedent = (s = '') => {
  const lines = String(s).replace(/^\n+|\s+$/g, '').split('\n');
  const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  return lines.map((l) => l.slice(ind)).join('\n');
};

// 셸 코드 하이라이트: 주석 / 명령 / 플래그 / 플레이스홀더
function hlShell(code) {
  return dedent(code)
    .split('\n')
    .map((line) => {
      if (/^\s*#/.test(line)) return `<span class="c">${esc(line)}</span>`;
      let h = esc(line);
      h = h.replace(/(^|\s)(--?[a-zA-Z][\w-]*)/g, '$1<span class="f">$2</span>');
      h = h.replace(/(&lt;[^&]+?&gt;)/g, '<span class="p">$1</span>');
      h = h.replace(/^(\s*)(docker|kubectl|helm|curl|cat|echo|kind|minikube)\b/, '$1<span class="k">$2</span>');
      h = h.replace(/(\s)(#\s.*)$/, '$1<span class="c">$2</span>');
      return h;
    })
    .join('\n');
}

function codeBlock(code, { lang = 'sh', label = '' } = {}) {
  const raw = dedent(code);
  const body = lang === 'out' ? esc(raw) : lang === 'yaml' ? hlYaml(raw) : hlShell(raw);
  const copyText = lang === 'out' ? '' : raw;
  return `<div class="code ${lang}">${label ? `<div class="code-label">${esc(label)}</div>` : ''}<pre><code>${body}</code></pre>${
    copyText ? `<button class="copy" data-copy="${esc(copyText)}" aria-label="복사">복사</button>` : ''
  }</div>`;
}

function hlYaml(raw) {
  return raw
    .split('\n')
    .map((line) => {
      if (/^\s*#/.test(line)) return `<span class="c">${esc(line)}</span>`;
      const m = line.match(/^(\s*-?\s*)([\w.\-/]+)(:)(.*)$/);
      if (m) return `${esc(m[1])}<span class="k">${esc(m[2])}</span>${m[3]}<span class="v">${esc(m[4])}</span>`;
      return esc(line);
    })
    .join('\n');
}

const toolOf = (id) => (id.startsWith('docker/') ? 'docker' : id.startsWith('kubectl/') ? 'kubectl' : 'recipes');
const allItems = [
  ...docker.map((c) => ({ ...c, tool: 'docker', path: `docker/${c.slug}` })),
  ...kubectl.map((c) => ({ ...c, tool: 'kubectl', path: `kubectl/${c.slug}` })),
];
const byPath = Object.fromEntries(allItems.map((c) => [c.path, c]));
recipes.forEach((r) => (byPath[`recipes/${r.slug}`] = { ...r, path: `recipes/${r.slug}`, name: r.title }));

function layout({ title, body, depth = 0, desc = '', base: forced }) {
  const base = forced || (depth ? '../'.repeat(depth) : './');
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc || '따라 하면서 바로 쓰는 Docker · kubectl 명령어 모음')}">
<link rel="stylesheet" href="${base}assets/style.css">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>⎈</text></svg>">
<script>try{if(localStorage.theme==='light')document.documentElement.classList.add('light')}catch(e){}</script>
</head>
<body>
<header class="top">
  <a class="brand" href="${base}">⎈ <span>k8s·Docker</span> 레퍼런스</a>
  <nav>
    <a href="${base}#docker">Docker</a>
    <a href="${base}#kubectl">kubectl</a>
    <a href="${base}#recipes">실전 레시피</a>
    <button class="theme" title="테마 전환" aria-label="테마 전환">◐</button>
  </nav>
</header>
${body}
<footer class="foot">명령어 옆 <kbd>복사</kbd> 버튼으로 바로 붙여넣기 · <kbd>/</kbd> 검색 · <kbd>&lt;이름&gt;</kbd> 부분은 자신의 값으로 바꾸세요</footer>
<script src="${base}assets/app.js"></script>
</body>
</html>`;
}

// ---------- index ----------
function card(c) {
  const ex = c.quick
    .map((q) => `<div class="q">${q.note ? `<div class="qn">${md(q.note)}</div>` : ''}${codeBlock(q.cmd)}</div>`)
    .join('');
  const search = [c.name, c.summary, c.category, ...(c.keywords || []), ...c.quick.map((q) => q.cmd + ' ' + (q.note || ''))]
    .join(' ')
    .toLowerCase();
  return `<article class="card ${c.tool}" data-search="${esc(search)}">
  <div class="card-h"><a href="${c.path}/" class="cmd-name">${esc(c.name)}</a><span class="sum">${md(c.summary)}</span></div>
  ${ex}
  <a class="more" href="${c.path}/">옵션·예제 더 보기 →</a>
</article>`;
}

function section(tool) {
  const { label, items } = TOOLS[tool];
  const cats = [...new Set(items.map((c) => c.category))];
  const list = allItems.filter((c) => c.tool === tool);
  return `<section id="${tool}" class="tool-sec" data-tool="${tool}">
  <h2 class="tool-h ${tool}">${label} <small>${list.length}개 명령</small></h2>
  <div class="cat-nav">${cats.map((cat) => `<a href="#${tool}-${slugify(cat)}">${esc(cat)}</a>`).join('')}</div>
  ${cats
    .map(
      (cat) => `<div class="cat" id="${tool}-${slugify(cat)}"><h3>${esc(cat)}</h3><div class="grid">${list
        .filter((c) => c.category === cat)
        .map(card)
        .join('')}</div></div>`
    )
    .join('')}
</section>`;
}

const slugify = (s) => s.replace(/[^\w가-힣]+/g, '-').replace(/^-|-$/g, '').toLowerCase();

function indexPage() {
  const recipeCards = recipes
    .map(
      (r) => `<a class="recipe card recipes" href="recipes/${r.slug}/" data-search="${esc(
        (r.title + ' ' + r.summary + ' ' + (r.keywords || []).join(' ')).toLowerCase()
      )}"><span class="r-emoji">${r.emoji}</span><div><strong>${esc(r.title)}</strong><p>${md(r.summary)}</p></div></a>`
    )
    .join('');
  const body = `<main class="wrap">
  <div class="hero">
    <h1>복사해서 바로 쓰는<br><span class="g">Docker · kubectl</span> 명령어</h1>
    <p>설명만 있는 목록이 아니라, 그대로 붙여넣어 따라 할 수 있는 예시 위주로 정리했습니다. 명령 이름을 누르면 옵션 표, 출력 예시, 자주 하는 실수까지 볼 수 있습니다.</p>
    <div class="search-box"><input id="q" type="search" placeholder="검색: 로그, 포트, 롤백, 이미지 정리, exec …  ( / 키 )" autocomplete="off"><span id="count"></span></div>
    <div class="filters">
      <button data-f="all" class="on">전체</button><button data-f="docker">Docker</button><button data-f="kubectl">kubectl</button><button data-f="recipes">레시피</button>
    </div>
  </div>
  <section id="recipes" class="tool-sec" data-tool="recipes">
    <h2 class="tool-h recipes">실전 레시피 <small>상황별 순서대로 따라 하기</small></h2>
    <div class="grid recipes-grid">${recipeCards}</div>
  </section>
  ${section('docker')}
  ${section('kubectl')}
  <p id="empty" hidden>검색 결과가 없습니다. 다른 단어로 찾아보세요.</p>
</main>`;
  return layout({ title: SITE, body });
}

// ---------- detail ----------
function relatedLinks(ids = [], depth) {
  if (!ids.length) return '';
  const base = '../'.repeat(depth);
  return `<h2>관련 명령</h2><div class="related">${ids
    .map((id) => {
      const t = byPath[id];
      if (!t) throw new Error('unknown related id: ' + id);
      return `<a class="${toolOf(id)}" href="${base}${id}/">${esc(t.name)}</a>`;
    })
    .join('')}</div>`;
}

function examplesHtml(examples = []) {
  return examples
    .map(
      (e, i) => `<div class="ex" id="ex-${i + 1}">
  <h3><span class="n">${i + 1}</span>${md(e.title)}</h3>
  ${e.desc ? `<p>${md(e.desc)}</p>` : ''}
  ${e.yaml ? codeBlock(e.yaml, { lang: 'yaml', label: e.yamlLabel || 'YAML' }) : ''}
  ${codeBlock(e.cmd)}
  ${e.out ? codeBlock(e.out, { lang: 'out', label: '출력 예시' }) : ''}
  ${e.note ? `<p class="note">💡 ${md(e.note)}</p>` : ''}
</div>`
    )
    .join('');
}

function detailPage(c) {
  const d = c.detail;
  const opts = d.options?.length
    ? `<h2>자주 쓰는 옵션</h2><table class="opts"><tbody>${d.options
        .map(([f, t]) => `<tr><td><code>${esc(f)}</code></td><td>${md(t)}</td></tr>`)
        .join('')}</tbody></table>`
    : '';
  const toc = (d.examples || [])
    .map((e, i) => `<a href="#ex-${i + 1}">${i + 1}. ${esc(e.title.replace(/`/g, ''))}</a>`)
    .join('');
  const body = `<main class="wrap detail">
  <div class="crumb"><a href="../../">홈</a> / <a href="../../#${c.tool}">${TOOLS[c.tool].label}</a> / ${esc(c.category)}</div>
  <h1 class="cmd-title ${c.tool}">${esc(c.name)}</h1>
  <p class="lead">${md(d.intro || c.summary)}</p>
  ${codeBlock(d.syntax, { label: '형식' })}
  ${toc ? `<div class="toc"><strong>예제 바로가기</strong>${toc}</div>` : ''}
  ${opts}
  <h2>따라 하는 예제</h2>
  ${examplesHtml(d.examples)}
  ${d.tips?.length ? `<h2>알아두면 좋은 점 · 흔한 실수</h2><ul class="tips">${d.tips.map((t) => `<li>${md(t)}</li>`).join('')}</ul>` : ''}
  ${relatedLinks(d.related, 2)}
</main>`;
  return layout({ title: `${c.name} — ${SITE}`, body, depth: 2, desc: c.summary });
}

function recipePage(r) {
  const steps = r.steps
    .map(
      (s, i) => `<div class="ex step" id="ex-${i + 1}">
  <h3><span class="n">${i + 1}</span>${md(s.title)}</h3>
  ${s.desc ? `<p>${md(s.desc)}</p>` : ''}
  ${s.yaml ? codeBlock(s.yaml, { lang: 'yaml', label: s.yamlLabel || 'YAML' }) : ''}
  ${s.cmd ? codeBlock(s.cmd) : ''}
  ${s.out ? codeBlock(s.out, { lang: 'out', label: '출력 예시' }) : ''}
  ${s.note ? `<p class="note">💡 ${md(s.note)}</p>` : ''}
</div>`
    )
    .join('');
  const body = `<main class="wrap detail">
  <div class="crumb"><a href="../../">홈</a> / <a href="../../#recipes">실전 레시피</a></div>
  <h1 class="cmd-title recipes">${r.emoji} ${esc(r.title)}</h1>
  <p class="lead">${md(r.intro || r.summary)}</p>
  ${r.prereq ? `<p class="note">준비물: ${md(r.prereq)}</p>` : ''}
  ${steps}
  ${r.tips?.length ? `<h2>정리</h2><ul class="tips">${r.tips.map((t) => `<li>${md(t)}</li>`).join('')}</ul>` : ''}
  ${relatedLinks(r.related, 2)}
</main>`;
  return layout({ title: `${r.title} — ${SITE}`, body, depth: 2, desc: r.summary });
}

// ---------- write ----------
function write(rel, html) {
  const f = join(OUT, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, html);
}

rmSync(OUT, { recursive: true, force: true });
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
write('index.html', indexPage());
for (const c of allItems) write(`${c.path}/index.html`, detailPage(c));
for (const r of recipes) write(`recipes/${r.slug}/index.html`, recipePage(r));
write('404.html', layout({ title: '페이지 없음', base: '/', body: '<main class="wrap"><h1>페이지를 찾을 수 없습니다</h1><p><a href="/">홈으로</a></p></main>' }));
console.log(`built: ${allItems.length} commands, ${recipes.length} recipes → dist/`);
