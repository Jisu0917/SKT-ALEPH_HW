// T05 공개 비교 보고서: data/comparison-report.json과 인수인계 문서·고정 검사 파일의 SHA-256을 이 화면에서 다시 계산해 대조한다.
const $ = (id) => document.getElementById(id);
const REPO = 'https://github.com/Jisu0917/SKT-ALEPH_HW/commit/';
function el(tag, attrs = {}, ...kids) { const n = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v); } n.append(...kids.flat().filter((x) => x != null)); return n; }
async function sha256(buf) { const d = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
const val = (v, unit = '') => (v == null ? el('span', { class: 'todo', text: '기록 필요' }) : document.createTextNode(`${v}${unit}`));
const link = (sha) => el('a', { href: REPO + sha, target: '_blank', rel: 'noopener noreferrer', class: 'mono', text: sha.slice(0, 7) });

async function main() {
  const data = await (await fetch('data/comparison-report.json', { cache: 'no-store' })).json();
  const { sessions: S, limits, fixed_tests: F, handoff: H, commits: C } = data;

  const rows = [
    ['실제 작업 시간', val(S.A.minutes, '분'), val(S.B.minutes, '분')],
    ['실제 요청·호출 수', val(S.A.requests, '회'), val(S.B.requests, '회')],
    ['오류 회차 수 (FAIL이 하나라도 나온 실행)', `${S.A.error_rounds}회`, `${S.B.error_rounds}회`],
    ['고정 검사 통과 수', `${S.A.pass} / ${S.A.total}`, `${S.B.pass} / ${S.B.total}`],
    ['시작 → 종료 고정 소스', el('span', {}, link(C.a_start.sha), ' → ', link(C.a_end_b_start.sha)), el('span', {}, link(C.a_end_b_start.sha), ' → ', link(C.b_end.sha))],
    ['메모', S.A.note, S.B.note]
  ];
  const cmp = $('cmp');
  cmp.append(el('thead', {}, el('tr', {}, ['항목', '세션 A', '세션 B'].map((t) => el('th', { scope: 'col', text: t })))));
  cmp.append(el('tbody', {}, rows.map(([k, a, b]) => el('tr', {}, el('th', { scope: 'row', text: k }), el('td', {}, a), el('td', {}, b)))));
  $('rule').append(data.tool_rule == null ? el('span', { class: 'todo', text: '작성 필요 (한 문장)' }) : document.createTextNode(data.tool_rule));
  if (limits.minutes != null) $('cmp').after(el('p', { class: 'muted small', text: `공통 상한: ${limits.minutes}분 · ${limits.requests}회` }));

  $('fixmeta').textContent = `파일 ${F.file} · 개수 ${F.count} · 삭제 ${F.removed}건 · 조건 완화 ${F.relaxed}건 · 기대값 변경 ${F.expectation_changed}건`;
  const fix = $('fix');
  fix.append(el('thead', {}, el('tr', {}, ['ID', '이름', '입력', '기대 결과'].map((t) => el('th', { scope: 'col', text: t })))));
  fix.append(el('tbody', {}, F.cases.map((c) => el('tr', {}, el('th', { scope: 'row', class: 'mono', text: c.id }), el('td', { text: c.name }), el('td', { text: c.input }), el('td', { text: c.expect })))));

  $('log').append(...data.timeline.map((t) => el('li', {}, el('b', { text: t.step }), ' · ', link(C[t.ref].sha), ' ', el('span', { class: 'muted small', text: C[t.ref].note }))));

  // 무결성: 인수인계 문서, 고정 검사 파일
  const hoBuf = await (await fetch(H.file, { cache: 'no-store' })).arrayBuffer();
  $('handoff').textContent = new TextDecoder().decode(hoBuf);
  const hoSha = await sha256(hoBuf);
  $('hometa').textContent = `SHA-256 ${hoSha} · 항목 ${H.sections}개 · 인수인계 누락: ${H.missing}`;
  let testSha = null;
  try { testSha = await sha256(await (await fetch('../' + F.file, { cache: 'no-store' })).arrayBuffer()); } catch { /* 아래에서 불일치로 표시 */ }
  const pass = (hoSha === H.sha256 ? 1 : 0) + (testSha === F.sha256 ? 1 : 0);
  const b = $('integrity');
  b.textContent = pass === 2 ? '무결성 2/2 일치 (인수인계 문서 · 고정 검사 파일)' : `무결성 ${pass}/2 — 불일치`;
  b.className = `badge ${pass === 2 ? 'ok' : 'bad'}`;
  document.body.dataset.ready = '1';
}
main().catch((e) => { const b = $('integrity'); b.textContent = '불러오기 실패: ' + e.message; b.className = 'badge bad'; document.body.dataset.ready = '1'; });
