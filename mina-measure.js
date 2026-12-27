'use strict';
(() => {
  // Shared tag IDs are set only after both are verified in the MINA account.
  const GTM_ID = 'GTM-5C8NB8QH';
  const GA4_ID = 'G-H8FLV1B8H1';
  const origin = 'https://djnaoyaman.github.io';
  const sites = new Map([
    ['/kentaro-ballpark/', {
      site_id: 'kentaro_ballpark', site_category: 'game', content_group: 'game',
      page_title: 'MINA | Baseball Typing'
    }]
  ]);
  const path = location.pathname.replace(/\/index\.html$/, '/');
  const site = sites.get(path);
  if (!site || location.origin !== origin || window.top !== window.self || window.minaMeasureReady) return;
  const panel = document.getElementById('mina-privacy');
  const consent = document.getElementById('mina-consent');
  const status = document.getElementById('mina-consent-status');
  if (!panel || !consent || !status) return;
  window.minaMeasureReady = true;
  const key = 'mina:consent:' + site.site_id + ':v1';
  const productionKey = 'mina:production';
  const optOutKey = 'mina:opt-out';
  const disableKey = 'ga-disable-' + GA4_ID;
  const page = {...site, page_location: origin + path, page_referrer: ''};
  const configured = /^GTM-[A-Z0-9]+$/.test(GTM_ID) && /^G-[A-Z0-9]+$/.test(GA4_ID);
  const params = new URLSearchParams(location.search);
  const optOut = params.get('mina_no_track') === '1';
  const preview = [...params.keys()].some(k => /^(?:(?:qa|debug|test|preview|release)(?:$|[_-])|gtm_)/i.test(k)) ||
    params.get('via') === 'test' || /^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash);
  const on = value => value === '1' || value === 'true';
  let ready = false, counted = false, loaded = false, stopped = false, failed = false;

  // Read the current decision before each activity, including restored/cross-tab pages.
  function choice() {
    try {
      if (optOut) {
        localStorage.setItem(productionKey, '1');
        localStorage.setItem(key, 'denied');
      }
      if (!configured || optOut || preview || location.origin !== origin ||
          location.pathname.replace(/\/index\.html$/, '/') !== path ||
          navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' ||
          window.doNotTrack === '1' || window.minaOptOut ||
          on(localStorage.getItem(productionKey)) || on(localStorage.getItem(optOutKey)) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && window[k] && !(stopped && k === disableKey)))
        return 'blocked';
      return localStorage.getItem(key) === 'granted' ? 'granted' : 'denied';
    } catch { return 'blocked'; }
  }

  function load() {
    if (loaded) return;
    const layer = window.dataLayer = window.dataLayer || [];
    const cmd = function() { layer.push(arguments); };
    // No consent-mode pings before opt-in. Never enable ads or automatic page views.
    cmd('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied',
      ad_personalization:'denied', personalization_storage:'denied'
    });
    cmd('set', {
      ...page, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, ads_data_redaction:true, url_passthrough:false
    });
    layer.push({...page, 'gtm.start':Date.now(), event:'gtm.js'});
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    tag.onerror = () => { failed = true; refresh(); };
    loaded = true;
    document.head.appendChild(tag);
  }

  function stop() {
    if (!loaded || stopped) return;
    window[disableKey] = true;
    stopped = true;
  }

  // Reconstruct each event so no arbitrary field, user input or stale value survives.
  function publish(event, extra = {}) {
    if (!ready || failed || stopped || document.prerendering || choice() !== 'granted') return;
    try {
      load();
      window.dataLayer.push({...page, event, game_mode:undefined, method:undefined,
        target_site_id:undefined, ...extra});
      if (event === 'page_view') counted = true;
    } catch { failed = true; stop(); }
  }

  function refresh() {
    const state = choice();
    consent.disabled = state === 'blocked';
    consent.checked = state === 'granted';
    panel.hidden = !configured;
    if (!consent.checked) stop();
    else if (!counted) publish('page_view');
    status.textContent = consent.disabled ? 'この環境では計測しません。' :
      !consent.checked ? 'オフ' : failed ? '計測を読み込めませんでした。' :
      stopped ? '次に開いたときからオンになります。' : 'オン　チェックを外すと停止します。';
  }
  consent.addEventListener('change', () => {
    if (choice() === 'blocked') return refresh();
    try { localStorage.setItem(key, consent.checked ? 'granted' : 'denied'); }
    catch {
      stop();
      consent.checked = false;
      consent.disabled = true;
      status.textContent = '設定を保存できないため、計測を停止しました。';
      return;
    }
    refresh();
  });
  window.addEventListener('storage', refresh);
  window.addEventListener('pageshow', refresh);
  document.addEventListener('prerenderingchange', refresh);
  document.addEventListener('mina:activity', ({detail:d}) => {
    if (!d || d.site_id !== site.site_id) return;
    if (d.event === 'page_view') {
      ready = true;
      refresh();
    } else if (!counted || choice() !== 'granted') {
      if (loaded) stop();
    } else if ((d.event === 'game_start' || d.event === 'game_complete') &&
               ['typing','keyboard','programming','league','quiz'].includes(d.game_mode)) {
      publish(d.event, {game_mode:d.game_mode});
    } else if (d.event === 'share' && ['native','copy_link'].includes(d.method)) {
      publish('share', {method:d.method});
    } else if (d.event === 'site_transition' && d.target_site_id === 'mina') {
      publish('site_transition', {target_site_id:'mina'});
    }
  });
  refresh();
})();
