import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from '../scripts/build.mjs';
import { dealStatus, feedXml, safeScriptJson, validateDate, validateDeals } from '../scripts/lib.mjs';

const NOW = Date.parse('2026-11-30T12:00:00+09:00');
const UPDATED = '2026-11-30T09:00:00+09:00';
const deal = (overrides = {}) => ({
  id: 'test-sale', title: '検証用セール', airline: '検証用航空', kind: 'sale', scope: 'international',
  regions: ['taiwan'], origins: ['NRT'], destinations: [{ code: 'TPE', city: '台北', country: '台湾', region: 'taiwan' }],
  price: { amount: null, currency: 'JPY', unit: '片道', scope: 'campaign', taxNote: '条件は公式ページで確認' },
  saleStart: '2026-11-29', saleEnd: '2026-11-30', travelStart: null, travelEnd: null,
  observedAt: UPDATED, source: { name: 'テスト出典', url: 'https://example.com/sale?a=1&b=2' },
  nonstopVerified: false, directEvidenceUrl: null, notes: ['条件 A & B'], verification: 'announcement', ...overrides,
});
const wrapper = items => ({ version: 1, updatedAt: UPDATED, items });

test('日付だけの販売期限は日本時間の当日末まで有効。期限不明を開催中と見せない', () => {
  assert.equal(dealStatus(deal(), Date.parse('2026-11-30T23:59:59.999+09:00')), 'active');
  assert.equal(dealStatus(deal(), Date.parse('2026-12-01T00:00:00+09:00')), 'ended');
  assert.equal(dealStatus(deal({ saleStart: '2026-12-01', saleEnd: '2026-12-02' }), NOW), 'upcoming');
  assert.equal(dealStatus(deal({ saleEnd: null }), NOW), 'unknown');
});

test('不正な日付・危険な出典・重複ID・根拠のない直行確認を拒否する', () => {
  assert.throws(() => validateDate('2026-02-30', 'date'), /実在/);
  assert.throws(() => validateDate('2026-11-30T24:00:00Z', 'date'), /時刻/);
  assert.throws(() => validateDeals(wrapper([deal(), deal()])), /重複/);
  assert.throws(() => validateDeals(wrapper([deal({ source: { name: 'x', url: 'javascript:alert(1)' } })])), /HTTPS/);
  assert.throws(() => validateDeals(wrapper([deal({ nonstopVerified: true })])), /directEvidenceUrl/);
  assert.throws(() => validateDeals(wrapper([deal({ price: { ...deal().price, amount: -1 } })])), /0 以上/);
  assert.doesNotThrow(() => validateDeals(wrapper([deal()])));
});

test('公開データはスクリプトを閉じる文字列を安全に保持する', () => {
  const original = { title: '</script><script>throw new Error("unsafe")</script>&\u2028\u2029' };
  const result = safeScriptJson(original);
  assert.equal(result.includes('<'), false);
  assert.equal(result.includes('&'), false);
  const context = { window: {} };
  vm.runInNewContext(`window.data = ${result};`, context);
  assert.equal(context.window.data.title, original.title);
});

test('RSS は終了済み・期限不明・直行未確認を除き、出典と条件を保持する', () => {
  const xml = feedXml([
    deal({ nonstopVerified: true, directEvidenceUrl: 'https://example.com/routes' }), deal({ id: 'old-sale', saleStart: '2026-11-01', saleEnd: '2026-11-02' }),
    deal({ id: 'unknown-sale', saleEnd: null }),
    deal({ id: 'unconfirmed-nonstop-sale' }),
  ], 'https://example.com/tobigoro/', UPDATED, NOW);
  assert.match(xml, /tobigoro:test-sale/);
  assert.doesNotMatch(xml, /tobigoro:old-sale|tobigoro:unknown-sale|tobigoro:unconfirmed-nonstop-sale/);
  assert.match(xml, /a=1&amp;b=2/);
  assert.match(xml, /条件 A &amp; B/);
});

test('RSS は確認7日以内の公式掲載運賃を収録し、繰り返し開催の条件を明示する', () => {
  const fares = [
    deal({ id: 'fresh-fare', kind: 'fare', saleStart: null, saleEnd: null, nonstopVerified: true, directEvidenceUrl: 'https://example.com/routes', observedAt: new Date(NOW - 7 * 86_400_000).toISOString(), price: { ...deal().price, scope: 'route' } }),
    deal({ id: 'stale-fare', kind: 'fare', saleStart: null, saleEnd: null, nonstopVerified: true, directEvidenceUrl: 'https://example.com/routes', observedAt: new Date(NOW - 7 * 86_400_000 - 1).toISOString() }),
    deal({ id: 'future-fare', kind: 'fare', saleStart: null, saleEnd: null, nonstopVerified: true, directEvidenceUrl: 'https://example.com/routes', observedAt: new Date(NOW + 60_000).toISOString() }),
    deal({ id: 'recurring-sale', recurring: true, nonstopVerified: true, directEvidenceUrl: 'https://example.com/routes', notes: ['金曜日のみ、午前中に開催。'] }),
  ];
  const xml = feedXml(fares, 'https://example.com/tobigoro/', UPDATED, NOW);
  assert.match(xml, /tobigoro:fresh-fare/);
  assert.match(xml, /NRT発 台北/);
  assert.match(xml, /公式ページ掲載運賃/);
  assert.doesNotMatch(xml, /tobigoro:stale-fare|tobigoro:future-fare/);
  assert.match(xml, /条件付きの繰り返しセール告知/);
  assert.match(xml, /金曜日のみ、午前中に開催/);
});

test('ビルドは入力の確認日時を維持し、入力不正時には既存公開物を壊さない', async () => {
  const root = await mkdtemp(join(tmpdir(), 'tobigoro-test-'));
  try {
    await mkdir(join(root, 'data'));
    await mkdir(join(root, 'site'));
    await writeFile(join(root, 'data/deals.json'), JSON.stringify(wrapper([deal()])));
    await writeFile(join(root, 'data/sources.json'), JSON.stringify(wrapper([])));
    await writeFile(join(root, 'site/config.json'), JSON.stringify({ baseUrl: 'https://example.com/tobigoro/' }));
    await writeFile(join(root, 'site/index.html'), '<!doctype html><title>test</title>');
    await writeFile(join(root, 'site/404.html'), '<!doctype html><title>404</title>');
    await writeFile(join(root, 'site/admin.html'), '<!doctype html><title>admin</title>');
    await writeFile(join(root, 'site/editor.html'), '<!doctype html><title>editor</title>');
    await build(root, { now: NOW });
    const script = await readFile(join(root, 'docs/data.js'), 'utf8');
    const context = { window: {} };
    vm.runInNewContext(script, context);
    assert.equal(context.window.TOBIGORO_DATA.updatedAt, UPDATED);
    assert.equal(context.window.TOBIGORO_DATA.deals[0].price.amount, null);
    assert.match(await readFile(join(root, 'docs/sitemap.xml'), 'utf8'), /https:\/\/example\.com\/tobigoro\//);
    assert.doesNotMatch(await readFile(join(root, 'docs/sitemap.xml'), 'utf8'), /404\.html|admin\.html|editor\.html/);
    assert.match(await readFile(join(root, 'docs/editor-validation.js'), 'utf8'), /export function validateDeals/);
    await writeFile(join(root, 'data/deals.json'), '{broken');
    await assert.rejects(build(root), /JSON が不正/);
    assert.equal(await readFile(join(root, 'docs/data.js'), 'utf8'), script);
  } finally { await rm(root, { recursive: true, force: true }); }
});
