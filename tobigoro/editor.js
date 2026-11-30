import { validateDeals, toTimestamp } from './editor-validation.js';

function initializeEditor() {
  const form = document.getElementById('deal-form');
  const message = document.getElementById('message');
  const destinations = document.getElementById('destinations');
  const preview = document.getElementById('preview');
  const acceptButton = document.getElementById('accept-record');
  const downloadButton = document.getElementById('download');
  let records = [];
  let datasetUpdatedAt = null;
  let addedCount = 0;
  let candidate = null;
  let baseReady = false;

  const value = name => form.elements.namedItem(name).value.trim();
  const checked = name => form.elements.namedItem(name).checked;
  const currentJapanMinute = () => new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
  const currentDataset = () => ({ version: 1, updatedAt: datasetUpdatedAt, items: records });

  function setMessage(text, error = false, reveal = false) {
    message.textContent = text;
    message.classList.toggle('error', error);
    if (reveal) message.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function updateSummary() {
    const count = document.getElementById('record-count');
    count.replaceChildren(document.createTextNode(String(records.length)));
    const unit = document.createElement('small');
    unit.textContent = '件';
    count.append(unit);
    document.getElementById('added-count').textContent = `この画面での追加 ${addedCount}件`;
    downloadButton.disabled = !baseReady;
    form.querySelector('[type="submit"]').disabled = !baseReady;
    const list = document.getElementById('record-list');
    const fragment = document.createDocumentFragment();
    records.slice(-100).forEach(record => {
      const item = document.createElement('li');
      item.textContent = record.title;
      fragment.append(item);
    });
    list.replaceChildren(fragment);
    if (records.length > 100) {
      const note = document.createElement('li');
      note.textContent = `直近の100件を表示。書き出すJSONには全${records.length}件を含みます。`;
      list.append(note);
    }
  }

  function addDestination() {
    const row = document.getElementById('destination-template').content.firstElementChild.cloneNode(true);
    const select = row.querySelector('.destination-region');
    const option = document.createElement('option');
    option.value = '';
    option.textContent = '地域を選択';
    select.prepend(option);
    select.value = '';
    row.querySelector('.remove').addEventListener('click', () => {
      row.remove();
      invalidatePreview();
    });
    destinations.append(row);
  }

  function invalidatePreview() {
    if (!candidate) return;
    candidate = null;
    acceptButton.disabled = true;
    preview.hidden = true;
  }

  function resetInputs() {
    candidate = null;
    preview.hidden = true;
    acceptButton.disabled = true;
    destinations.replaceChildren();
    addDestination();
    form.elements.namedItem('observedAt').value = currentJapanMinute();
    form.elements.namedItem('directUrl').required = false;
  }

  function uniqueId(origins, arrival, observedAt) {
    const base = [value('kind'), origins.join('-') || 'jp', arrival.map(item => item.code).join('-') || 'sale', observedAt.slice(0, 10).replaceAll('-', '')].join('-').toLowerCase();
    let id = base;
    let suffix = 2;
    while (records.some(record => record.id === id)) id = `${base}-${suffix++}`;
    return id;
  }

  function readCandidate() {
    const origins = [...new Set(value('origins').split(/[,、\s]+/).filter(Boolean).map(code => code.toUpperCase()))];
    const arrival = [...destinations.querySelectorAll('.destination')].flatMap(row => {
      const code = row.querySelector('.destination-code').value.trim().toUpperCase();
      const city = row.querySelector('.destination-city').value.trim();
      const country = row.querySelector('.destination-country').value.trim();
      const region = row.querySelector('.destination-region').value;
      if (!code && !city && !country) return [];
      if (!code || !city || !country || !region) throw new Error('到着地は空港コード・都市名・国や地域名・検索用地域をそろえて入力してください。');
      return [{ code, city, country, region }];
    });
    const observedAt = `${value('observedAt')}:00+09:00`;
    const amount = value('amount') === '' ? null : Number(value('amount'));
    const notes = value('notes').split(/\r?\n/).map(note => note.trim()).filter(Boolean);
    const record = {
      id: value('recordId') || uniqueId(origins, arrival, observedAt),
      title: value('title'), airline: value('airline'), kind: value('kind'), scope: value('scope'),
      regions: [...new Set(arrival.map(item => item.region).concat(value('scope') === 'domestic' ? ['japan'] : []))],
      origins, destinations: arrival,
      price: { amount, currency: 'JPY', unit: value('unit'), scope: value('priceScope'), taxNote: value('taxNote') },
      saleStart: value('saleStart') || null, saleEnd: value('saleEnd') || null,
      travelStart: value('travelStart') || null, travelEnd: value('travelEnd') || null,
      observedAt, source: { name: value('sourceName'), url: value('sourceUrl') },
      nonstopVerified: checked('nonstop'), directEvidenceUrl: value('directUrl') || null,
      notes, verification: value('verification'), recurring: checked('recurring'),
    };
    if (value('campaignId')) record.campaignId = value('campaignId');
    if (origins.length === 1 && arrival.length === 1) record.routes = [{ from: origins[0], to: arrival[0].code }];
    if (record.price.scope === 'route' && (origins.length !== 1 || arrival.length !== 1)) throw new Error('路線別の運賃は、出発空港と到着地をひとつずつ指定してください。複数路線の最安額はキャンペーン全体を選んでください。');
    if (record.verification === 'itinerary' && (amount === null || !record.travelStart || origins.length !== 1 || arrival.length !== 1 || !notes.length)) throw new Error('具体的な日程の確認には、運賃・出発空港ひとつ・到着地ひとつ・搭乗開始日・人数や荷物などの補足条件を入力してください。');
    validateDeals({ version: 1, updatedAt: observedAt, items: [...records, record] });
    if (toTimestamp(observedAt) > Date.now() + 5 * 60 * 1000) throw new Error('確認日時が未来になっています。実際に情報を確認した日時を入力してください。');
    return record;
  }

  function showPreview(record) {
    document.getElementById('preview-title').textContent = record.title;
    const price = document.getElementById('preview-price');
    price.replaceChildren(document.createTextNode(record.price.amount === null ? '価格の明示なし' : `¥${record.price.amount.toLocaleString('ja-JP')}`));
    if (record.price.amount !== null) {
      const caption = document.createElement('small');
      caption.textContent = ` から / ${record.price.unit}`;
      price.append(caption);
    }
    document.getElementById('preview-tax').textContent = record.price.taxNote;
    const detail = document.getElementById('preview-details');
    detail.replaceChildren();
    const fields = [
      ['航空会社', record.airline],
      ['情報の種類', record.kind === 'fare' ? '公式ページ掲載運賃' : record.recurring ? '条件付きの繰り返しセール' : '期間のあるセール告知'],
      ['対象', `${record.origins.join('・') || '出発空港未指定'} / ${record.destinations.map(item => `${item.city}（${item.code}）`).join('・') || '到着地未指定'}`],
      ['価格の範囲', record.price.scope === 'campaign' ? 'キャンペーン全体の最安額。対象路線によって異なります。' : '記載した路線の運賃'],
      ['直行便対象', record.nonstopVerified ? '根拠を確認済み' : '未確認'],
      ['販売期間', `${record.saleStart || '開始不明'} 〜 ${record.saleEnd || '終了不明'}`],
      ['搭乗期間', `${record.travelStart || '開始不明'} 〜 ${record.travelEnd || '終了不明'}`],
      ['確認した範囲', record.verification === 'announcement' ? '公式告知。具体的な日程の空席は未確認。' : '具体的な日程・運賃を確認'],
      ['確認日時', `${value('observedAt').replace('T', ' ')} 日本時間`],
      ['記録ID', record.id],
    ];
    fields.forEach(([label, text]) => {
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = text;
      detail.append(term, description);
    });
    [['公式出典', record.source.url], ['直行便の根拠', record.directEvidenceUrl]].forEach(([label, url]) => {
      if (!url) return;
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      const link = document.createElement('a');
      term.textContent = label;
      link.textContent = url;
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      description.append(link);
      detail.append(term, description);
    });
    const list = document.getElementById('preview-notes');
    list.replaceChildren();
    record.notes.forEach(note => { const li = document.createElement('li'); li.textContent = note; list.append(li); });
    document.getElementById('preview-json').textContent = JSON.stringify(record, null, 2);
    acceptButton.disabled = false;
    preview.hidden = false;
    preview.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  form.addEventListener('input', invalidatePreview);
  form.addEventListener('change', invalidatePreview);
  form.addEventListener('reset', () => { setTimeout(resetInputs, 0); });
  document.getElementById('nonstop').addEventListener('change', event => { form.elements.namedItem('directUrl').required = event.target.checked; });
  document.getElementById('add-destination').addEventListener('click', () => { addDestination(); invalidatePreview(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!baseReady || !form.reportValidity()) return;
    try {
      candidate = readCandidate();
      showPreview(candidate);
      setMessage('入力の形式を確認しました。出典・価格・条件をプレビューで確認してください。');
    } catch (error) {
      candidate = null;
      preview.hidden = true;
      setMessage(error.message, true, true);
    }
  });
  acceptButton.addEventListener('click', () => {
    if (!candidate) return;
    const next = [...records, candidate];
    const updatedAt = [datasetUpdatedAt, candidate.observedAt].filter(Boolean).sort((a, b) => toTimestamp(b) - toTimestamp(a))[0];
    try { validateDeals({ version: 1, updatedAt, items: next }); }
    catch (error) { setMessage(error.message, true, true); return; }
    const title = candidate.title;
    records = next;
    datasetUpdatedAt = updatedAt;
    addedCount += 1;
    form.reset();
    updateSummary();
    setMessage(`「${title}」を作業用一覧に加えました。JSONを書き出すと、全${records.length}件をダウンロードできます。公開サイトはまだ変更されていません。`, false, true);
  });
  downloadButton.addEventListener('click', () => {
    if (!baseReady) return;
    try {
      const data = currentDataset();
      validateDeals(data);
      const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'deals.json';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      document.getElementById('download-note').textContent = `${records.length}件のJSONを作成し、ダウンロードを開始しました。端末の保存先を確認してください。`;
      setMessage('JSONのダウンロードを開始しました。ファイルを検証・ビルドしてGitHubへ反映すると、公開内容が更新されます。');
    } catch (error) { setMessage(error.message, true, true); }
  });
  document.getElementById('import-file').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      validateDeals(data);
      records = data.items;
      datasetUpdatedAt = data.updatedAt;
      addedCount = 0;
      baseReady = true;
      form.reset();
      updateSummary();
      setMessage(`${file.name}の${records.length}件を検証し、作業用一覧に読み込みました。公開サイトは変更されていません。`);
    } catch (error) { setMessage(`読み込めませんでした。${error.message} それまでの作業用一覧は保持しています。`, true, true); }
    finally { event.target.value = ''; }
  });

  resetInputs();
  try {
    const payload = window.TOBIGORO_DATA;
    if (!payload || !Array.isArray(payload.deals) || !payload.updatedAt) throw new Error('掲載済みデータを読み込めませんでした。手元のdeals.jsonを読み込んでください。');
    const base = { version: 1, updatedAt: payload.updatedAt, items: JSON.parse(JSON.stringify(payload.deals)) };
    validateDeals(base);
    records = base.items;
    datasetUpdatedAt = base.updatedAt;
    baseReady = true;
    setMessage(`掲載済みの${records.length}件を読み込みました。新規情報を追加できます。`);
  } catch (error) { setMessage(error.message, true); }
  updateSummary();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeEditor, { once: true });
else initializeEditor();
