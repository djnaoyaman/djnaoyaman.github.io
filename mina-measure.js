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
  const disableKey = 'ga-disable-' + GA4_ID;
  const page = {...site, page_location: origin + path, page_referrer: ''};
  const configured = /^GTM-[A-Z0-9]+$/.test(GTM_ID) && /^G-[A-Z0-9]+$/.test(GA4_ID);
  const denyKeys = new Set(['mina:production','mina:opt-out','mina_internal','mina_analytics_disabled','mina.kpp.internal','kpp_internal','mina.kikizake.internal','buncho.analytics.qa','mina:preview','mina_no_track','sanrei_analytics_debug']);
  const on = value => /^(1|true|yes|on)$/i.test(String(value ?? '').trim());
  let locked = false;
  const internalKey = k => denyKeys.has(k) || /^mina[:_](?:production|preview|internal|opt[-_]?out|no[-_]?track|analytics[-_]?disabled|qa|test|debug)$/i.test(k);
  const productionKeyName = k => internalKey(k) && !/(?:opt[-_]?out|no[-_]?track|disabled)/i.test(k);
  const refusalParam = k => /^(?:mina_no_track|analytics_consent|mina[:_](?:opt[-_]?out|analytics[-_]?disabled))(?:$|[-_])/i.test(k);
  const explicitProduction = k => !refusalParam(k) && (productionKeyName(String(k).trim().toLowerCase()) || /^(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal|gtm|gtag)(?:$|[-_])/i.test(k));
  function sealProduction() {
    locked = true;
    sessionStorage.setItem('mina:preview','1');
    sessionStorage.setItem('mina:production','1');
  }
  function deniedMarker(k,v) {
    k = String(k).trim().toLowerCase();
    if (internalKey(k) && on(v)) {
      if (productionKeyName(k)) sealProduction();
      return true;
    }
    return k==='analytics_consent' && String(v ?? '').trim().toLowerCase()==='denied';
  }
  function storageDenied(store) {
    let denied=false;
    const keys=Array.from({length:store.length},(_,i)=>store.key(i));
    for(const k of keys) if(k!==null && deniedMarker(k,store.getItem(k)))denied=true;
    return denied;
  }
  function queryParams(q) {
    for (const [k,v] of q) {
      if (refusalParam(k)) {
        locked = true;
        if (/^mina_no_track$/i.test(k) && on(v)) {
          localStorage.setItem('mina:opt-out','1');
          localStorage.setItem(key,'denied');
        }
      } else if (explicitProduction(k) || (/^via$/i.test(k) && /^test$/i.test(v))) sealProduction();
    }
  }
  function contextDenied() {
    queryParams(new URLSearchParams(location.search));
    let frag=String(location.hash||'').replace(/^#/,'').replace(/^\/+/, '');
    if(!/[?=&]/.test(frag)) frag=decodeURIComponent(frag).replace(/^\/+/, '');
    const q=frag.indexOf('?'), before=q>=0?frag.slice(0,q):frag;
    const key=decodeURIComponent(before.split(/[=&]/,1)[0]);
    if(refusalParam(key))locked=true;
    else if(explicitProduction(key) || /^(?:preview|debug|qa|test|gtm_)/i.test(key))sealProduction();
    queryParams(new URLSearchParams(q>=0&&!/[=&]/.test(before)?frag.slice(q+1):frag));
    if(window.__MINA_INTERNAL__) sealProduction();
    const a=storageDenied(localStorage), b=storageDenied(sessionStorage);
    let c=false;
    for(const pair of document.cookie.split(';')){
      const i=pair.indexOf('=');
      if(i>=0 && deniedMarker(pair.slice(0,i),pair.slice(i+1)))c=true;
    }
    return locked || a || b || c;
  }
  let ready = false, counted = false, loaded = false, stopped = false, failed = false;

  // Read the current decision before each activity, including restored/cross-tab pages.
  function choice() {
    try {
      const denied = contextDenied();
      if (!configured || denied || location.origin !== origin ||
          location.pathname.replace(/\/index\.html$/, '/') !== path ||
          navigator.webdriver || /Codex|ChatGPT|Headless|Playwright|Googlebot|Google-InspectionTool|bingbot|crawler|spider/i.test(navigator.userAgent||'') ||
          navigator.globalPrivacyControl || on(navigator.doNotTrack) || on(window.doNotTrack) || window.minaOptOut ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && window[k] && !(stopped && k === disableKey)))
        return 'blocked';
      return localStorage.getItem(key) === 'granted' ? 'granted' : 'denied';
    } catch { locked=true; return 'blocked'; }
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
  window.addEventListener('hashchange', refresh);
  window.addEventListener('popstate', refresh);
  document.addEventListener('prerenderingchange', refresh);
  document.addEventListener('visibilitychange', refresh);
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
