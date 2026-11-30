const DAY = 86_400_000;
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

export function assert(condition, message) {
  if (!condition) throw new Error(message);
}

export function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateDate(value, label, { nullable = true } = {}) {
  if (value == null && nullable) return null;
  assert(typeof value === 'string' && (DATE_ONLY.test(value) || ISO_TIMESTAMP.test(value)), `${label} は日付またはタイムゾーン付き ISO 日時にしてください`);
  const dayPart = value.slice(0, 10);
  const calendarDate = new Date(`${dayPart}T00:00:00Z`);
  assert(Number.isFinite(calendarDate.getTime()) && calendarDate.toISOString().slice(0, 10) === dayPart, `${label} は実在する日付にしてください`);
  if (!DATE_ONLY.test(value)) {
    const clock = value.slice(11).match(/^(\d{2}):(\d{2})(?::(\d{2}))?/);
    assert(clock && Number(clock[1]) < 24 && Number(clock[2]) < 60 && Number(clock[3] || 0) < 60, `${label} の時刻が不正です`);
  }
  const timestamp = new Date(DATE_ONLY.test(value) ? `${value}T00:00:00+09:00` : value).getTime();
  assert(Number.isFinite(timestamp), `${label} は有効な日時にしてください`);
  return timestamp;
}

export function toTimestamp(value, endOfDay = false) {
  if (value == null) return null;
  const timestamp = validateDate(value, '日付');
  return DATE_ONLY.test(value) && endOfDay ? timestamp + DAY - 1 : timestamp;
}

export function dealStatus(deal, now = Date.now()) {
  const start = toTimestamp(deal.saleStart);
  const end = toTimestamp(deal.saleEnd, true);
  if (end !== null && now > end) return 'ended';
  if (start !== null && now < start) return 'upcoming';
  if (end !== null) return 'active';
  // A missing deadline is not evidence that an old announcement is still live.
  return 'unknown';
}

export function validateHttps(value, label) {
  assert(typeof value === 'string' && value.trim() === value, `${label} は HTTPS URL にしてください`);
  let url;
  try { url = new URL(value); } catch { throw new Error(`${label} は有効な HTTPS URL にしてください`); }
  assert(url.protocol === 'https:' && url.hostname && !url.username && !url.password, `${label} は認証情報を含まない HTTPS URL にしてください`);
  return value;
}

function validateWrapper(data, label) {
  assert(isRecord(data), `${label} はオブジェクトにしてください`);
  assert(data.version === 1, `${label}.version は 1 にしてください`);
  validateDate(data.updatedAt, `${label}.updatedAt`, { nullable: false });
  assert(Array.isArray(data.items), `${label}.items は配列にしてください`);
  const ids = new Set();
  for (const item of data.items) {
    assert(isRecord(item) && typeof item.id === 'string' && /^[a-z0-9][a-z0-9_-]*$/i.test(item.id), `${label} の id は英数字・ハイフン・アンダースコアで指定してください`);
    assert(!ids.has(item.id), `${label} の id が重複しています: ${item.id}`);
    ids.add(item.id);
  }
}

export function validateDeals(data) {
  validateWrapper(data, 'deals');
  for (const deal of data.items) {
    const label = `deals.${deal.id}`;
    assert(typeof deal.title === 'string' && deal.title.trim(), `${label}.title が必要です`);
    assert(typeof deal.airline === 'string' && deal.airline.trim(), `${label}.airline が必要です`);
    assert(['sale', 'fare'].includes(deal.kind), `${label}.kind が不正です`);
    assert(['international', 'domestic', 'mixed'].includes(deal.scope), `${label}.scope が不正です`);
    assert(Array.isArray(deal.regions) && deal.regions.every(v => typeof v === 'string'), `${label}.regions は文字列の配列にしてください`);
    assert(Array.isArray(deal.origins) && deal.origins.every(v => /^[A-Z]{3}$/.test(v)), `${label}.origins は IATA コードの配列にしてください`);
    assert(Array.isArray(deal.destinations), `${label}.destinations は配列にしてください`);
    for (const destination of deal.destinations) {
      assert(isRecord(destination) && /^[A-Z]{3}$/.test(destination.code) && typeof destination.city === 'string' && destination.city.trim(), `${label}.destinations に正しい空港コードと都市名が必要です`);
    }
    assert(isRecord(deal.price), `${label}.price が必要です`);
    assert(deal.price.amount === null || (typeof deal.price.amount === 'number' && Number.isFinite(deal.price.amount) && deal.price.amount >= 0), `${label}.price.amount は 0 以上の数値または null にしてください`);
    assert(deal.price.currency === 'JPY', `${label}.price.currency は JPY にしてください。通貨の換算は自動では行いません`);
    assert(['片道', '往復'].includes(deal.price.unit), `${label}.price.unit は片道または往復にしてください`);
    assert(['campaign', 'route'].includes(deal.price.scope), `${label}.price.scope は campaign または route にしてください`);
    assert(typeof deal.price.taxNote === 'string', `${label}.price.taxNote が必要です`);
    assert(isRecord(deal.source) && typeof deal.source.name === 'string' && deal.source.name.trim(), `${label}.source.name が必要です`);
    validateHttps(deal.source.url, `${label}.source.url`);
    validateDate(deal.observedAt, `${label}.observedAt`, { nullable: false });
    for (const field of ['saleStart', 'saleEnd', 'travelStart', 'travelEnd']) validateDate(deal[field], `${label}.${field}`);
    if (deal.saleStart && deal.saleEnd) assert(toTimestamp(deal.saleStart) <= toTimestamp(deal.saleEnd, true), `${label} の販売期間が逆転しています`);
    if (deal.travelStart && deal.travelEnd) assert(toTimestamp(deal.travelStart) <= toTimestamp(deal.travelEnd, true), `${label} の搭乗期間が逆転しています`);
    assert(typeof deal.nonstopVerified === 'boolean', `${label}.nonstopVerified が必要です`);
    if (deal.directEvidenceUrl != null) validateHttps(deal.directEvidenceUrl, `${label}.directEvidenceUrl`);
    assert(!deal.nonstopVerified || Boolean(deal.directEvidenceUrl), `${label} の直行便確認には directEvidenceUrl が必要です`);
    assert(['announcement', 'itinerary'].includes(deal.verification), `${label}.verification が不正です`);
    assert(Array.isArray(deal.notes) && deal.notes.every(v => typeof v === 'string'), `${label}.notes は文字列の配列にしてください`);
    if (deal.recurring != null) {
      assert(typeof deal.recurring === 'boolean', `${label}.recurring は true または false にしてください`);
      assert(!deal.recurring || deal.notes.some(note => note.trim()), `${label} の繰り返し開催には曜日・時間などの条件を notes に記載してください`);
    }
    if (deal.campaignId != null) assert(typeof deal.campaignId === 'string' && deal.campaignId.trim(), `${label}.campaignId は文字列にしてください`);
    if (deal.routes != null) {
      assert(Array.isArray(deal.routes) && deal.routes.every(route => isRecord(route) && /^[A-Z]{3}$/.test(route.from) && /^[A-Z]{3}$/.test(route.to)), `${label}.routes は from と to の空港コードを持つ配列にしてください`);
    }
  }
  return data;
}

export function validateSources(data) {
  validateWrapper(data, 'sources');
  for (const source of data.items) {
    const label = `sources.${source.id}`;
    assert(typeof source.name === 'string' && source.name.trim(), `${label}.name が必要です`);
    validateHttps(source.url, `${label}.url`);
    validateDate(source.checkedAt, `${label}.checkedAt`, { nullable: false });
    assert(['airline', 'airport'].includes(source.kind), `${label}.kind が不正です`);
    assert(['domestic', 'international', 'both'].includes(source.scope), `${label}.scope が不正です`);
    assert(['confirmed', 'limited'].includes(source.checkStatus), `${label}.checkStatus が不正です`);
    assert(Array.isArray(source.regions) && source.regions.every(v => typeof v === 'string'), `${label}.regions は文字列の配列にしてください`);
    assert(typeof source.description === 'string', `${label}.description が必要です`);
  }
  return data;
}

export function safeScriptJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
}

export function feedXml(deals, baseUrl, updatedAt, now = Date.now()) {
  const items = deals.filter(deal => {
    if (!deal.nonstopVerified) return false;
    const status = dealStatus(deal, now);
    if (status === 'ended') return false;
    if (deal.kind === 'fare') {
      const age = now - toTimestamp(deal.observedAt);
      return age >= 0 && age <= 7 * DAY;
    }
    return ['active', 'upcoming'].includes(status);
  })
    .sort((a, b) => toTimestamp(b.observedAt) - toTimestamp(a.observedAt))
    .map(deal => {
      const price = deal.price.amount == null ? '価格は公式ページでご確認ください。' : `${deal.price.unit} ${deal.price.amount.toLocaleString('ja-JP')} 円から。${deal.price.scope === 'campaign' ? 'セール全体の告知最安額で、路線により異なります。' : ''}`;
      const type = deal.kind === 'fare'
        ? (deal.verification === 'itinerary' ? '具体的な日程で確認した運賃。' : '公式ページ掲載運賃。具体的な日程の空席は未確認です。')
        : deal.recurring ? '条件付きの繰り返しセール告知。実施曜日・時間・対象条件をご確認ください。'
          : dealStatus(deal, now) === 'upcoming' ? '開催予告。' : '公式セール告知。';
      const title = deal.price.scope === 'route' && deal.origins.length && deal.destinations.length
        ? `${deal.origins.join('/')}発 ${deal.destinations.map(destination => destination.city).join('・')}｜${deal.title}`
        : deal.title;
      const description = [type, price, deal.price.taxNote, deal.saleEnd ? `販売期限 ${deal.saleEnd}。` : '販売期限の明示なし。', `情報確認 ${deal.observedAt}。`, ...deal.notes, '予約時点の空席・総額は公式サイトでご確認ください。'].filter(Boolean).join(' ');
      return `    <item>\n      <title>${escapeXml(title)}</title>\n      <link>${escapeXml(deal.source.url)}</link>\n      <guid isPermaLink="false">tobigoro:${escapeXml(deal.id)}</guid>\n      <description>${escapeXml(description)}</description>\n      <pubDate>${new Date(toTimestamp(deal.observedAt)).toUTCString()}</pubDate>\n    </item>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>トビゴロ — 日本発の直行便セール</title>\n    <link>${escapeXml(baseUrl)}</link>\n    <description>出典と確認日時がわかる航空券セール情報。告知価格は予約時点の販売価格を保証するものではありません。</description>\n    <language>ja</language>\n    <lastBuildDate>${new Date(now).toUTCString()}</lastBuildDate>\n    <atom:link href="${escapeXml(new URL('feed.xml', baseUrl).href)}" rel="self" type="application/rss+xml"/>\n${items.join('\n')}\n  </channel>\n</rss>\n`;
}
