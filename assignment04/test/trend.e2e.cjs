// T05 고정 검사: 원장 입력과 사용자가 보는 화면을 함께 검사한다.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../..');
let server, browser, origin;
const mimes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const day = n => `2026-01-${String(n).padStart(2, '0')}`;
const rows8 = Array.from({ length: 8 }, (_, i) => [day(i + 1), 100 + i]);
function ledger(pairs, stale = false) {
  const rows = pairs.map(([date, value]) => {
    const reading = { signal_id: 'test', normalized_value: value, unit: '건', source_name: '합성', source_url: 'https://example.com/', source_time: date + 'T00:00:00Z', fetched_at: date + 'T01:00:00Z', record_timezone: 'Asia/Seoul', record_date: date };
    return { record_id: 'test:' + date, signal_id: 'test', record_date: date, normalized_value: value, unit: '건', first_fetched_at: reading.fetched_at, last_fetched_at: reading.fetched_at, update_count: 1, reading, evidence: null };
  });
  return { daily_readings: rows, current_reading: rows.at(-1)?.reading || null, status: stale ? { freshness: 'stale', error_code: 'timeout' } : { freshness: 'fresh', error_code: 'none' }, last_comparison: {}, attempts: [] };
}
before(async () => {
  server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://local').pathname).replace(/^\/+/, '');
    const file = path.resolve(root, name || 'index.html');
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file, (err, data) => { if (err) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': mimes[path.extname(file)] || 'application/octet-stream' }); res.end(data); });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  const executablePath = process.env.T05_BROWSER || (process.platform === 'win32' ? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' : undefined);
  browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
});
after(async () => { if (browser) await browser.close(); if (server) await new Promise(resolve => server.close(resolve)); });
async function open(pairs, opts = {}) {
  const page = await browser.newPage({ viewport: opts.mobile ? { width: 375, height: 812 } : { width: 1360, height: 900 } });
  page.setDefaultTimeout(1500);
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/assignment04/data/ledger.json', route => route.fulfill({ json: ledger(pairs, opts.stale) }));
  await page.goto(origin + '/assignment04/index.html');
  await page.waitForSelector('body[data-ready="1"]', { timeout: 15000 });
  return { page, errors };
}
async function points(page) { return page.locator('#dailyTrend [data-date][data-value]').evaluateAll(es => es.map(e => ({ date: e.getAttribute('data-date'), value: Number(e.getAttribute('data-value')), text: e.textContent, cy: e.getAttribute('cy') || e.querySelector('circle')?.getAttribute('cy') }))); }
async function check(pairs, verify, opts) { const { page, errors } = await open(pairs, opts); try { await verify(page); assert.deepEqual(errors, []); } finally { await page.close(); } }
const expectPairs = (p, expected) => assert.deepEqual(p.map(x => [x.date, x.value]), expected);
test('T01 빈 기록', () => check([], async p => { assert.match(await p.locator('#dailyTrend').innerText(), /기록.*없/); assert.equal((await points(p)).length, 0); }));
test('T02 기록 1건', () => check([[day(1),100]], async p => { const a = await points(p); expectPairs(a, [[day(1),100]]); assert.match(await p.locator('#dailyTrend').innerText(), /100/); assert.match(await p.locator('#dailyTrend').innerText(), /2026-01-01/); }));
test('T03 기록 2건', () => check([[day(1),100],[day(2),120]], async p => expectPairs(await points(p), [[day(1),100],[day(2),120]])));
test('T04 기록 8건', () => check(rows8, async p => expectPairs(await points(p), rows8)));
test('T05 같은 값 높이', () => check([[day(1),100],[day(2),100]], async p => { const a = await points(p); expectPairs(a, [[day(1),100],[day(2),100]]); assert.ok(a[0].cy !== null); assert.equal(a[0].cy, a[1].cy); assert.doesNotMatch(await p.locator('#dailyTrend').innerText(), /NaN/); }));
test('T06 0 포함', () => check([[day(1),0],[day(2),1]], async p => expectPairs(await points(p), [[day(1),0],[day(2),1]])));
test('T07 날짜 정렬', () => check([[day(3),103],[day(1),101],[day(2),102]], async p => expectPairs(await points(p), [[day(1),101],[day(2),102],[day(3),103]])));
test('T08 그래프와 표 값 일치', () => check([[day(1),1000],[day(2),1010],[day(3),1015]], async p => { const a = await points(p); for (const x of a) { const row = p.locator(`#dailyTable tr[data-date="${x.date}"]`); assert.equal(Number((await row.locator('td').first().innerText()).replaceAll(',', '')), x.value); } assert.equal(a.length, 3); }));
test('T09 실패 시 보존', () => check([[day(1),100],[day(2),120]], async p => { expectPairs(await points(p), [[day(1),100],[day(2),120]]); assert.match(await p.locator('#liveStatus').innerText(), /오래된 값/); assert.match(await p.locator('#liveStatus').innerText(), /timeout/); }, { stale: true }));
test('T10 모바일 날짜와 값 확인', () => check(rows8, async p => { expectPairs(await points(p), rows8); for (const [date,value] of rows8) { const item = p.locator(`#dailyTrend [data-date="${date}"][data-value="${value}"]`); await item.scrollIntoViewIfNeeded(); assert.ok(await item.isVisible()); const label = await item.getAttribute('aria-label') || await item.innerText(); assert.ok(label.includes(date) && label.includes(String(value))); } }, { mobile: true }));
