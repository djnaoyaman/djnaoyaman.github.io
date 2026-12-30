/* MINA Official • 2026-12-28. One explicitly opted-in stream, no automatic page views. */
(() => {
  'use strict';
  const host = 'https://djnaoyaman.github.io';
  const measurement = 'G-H8FLV1B8H1';
  const container = 'GTM-5C8NB8QH';
  const site = 'mina', category = 'portal', group = 'portal';
  // Fixed public paths only. Keep this list in sync with the published edition.
  const pages = new Set(["/","/profile.html","/mina.html","/inquiry.html"]);
  const normalize = () => location.pathname.replace(/\/index\.html$/, '/');
  const path = normalize();
  if (location.origin !== host || !pages.has(path) || window.top !== window.self || window.__minaOfficial) return;
  const panel = document.querySelector('[data-mina-consent]');
  if (!panel || window.gtag || window.google_tag_manager ||
      document.querySelector('script[src*="googletagmanager.com/"]')) return;
  window.__minaOfficial = true;
  const consent = 'mina:consent:' + site + ':v1';
  const disable = 'ga-disable-' + measurement;
  const item = path.slice(path.lastIndexOf('/') + 1).replace(/\.html$/, '') || 'index';
  const page = Object.freeze({
    site_id: site, site_category: category, content_group: group, content_id: item,
    page_location: host + path, page_title: 'MINA' + ' | ' + item, page_referrer: ''
  });
  let started = false, stopped = false, failed = false;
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
          localStorage.setItem(consent,'denied');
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
  function choice() {
    try {
      const denied = contextDenied();
      if (denied || location.origin !== host || normalize() !== path || navigator.webdriver ||
          /Codex|ChatGPT|Headless|Playwright|Googlebot|Google-InspectionTool|bingbot|crawler|spider/i.test(navigator.userAgent||'') ||
          navigator.globalPrivacyControl || on(navigator.doNotTrack) || on(window.doNotTrack) ||
          window.minaOptOut || window['ga-disable-G-PT03XG7KQR'] || (window[disable] && !stopped) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && k !== disable && window[k])) return 'blocked';
      return localStorage.getItem(consent) === 'granted' ? 'granted' : 'denied';
    } catch { locked=true; return 'blocked'; }
  }
  function stop() {
    if (started) {
      window[disable] = true;
      stopped = true;
    }
  }
  // Explicit lists prevent raw search terms, names and arbitrary URLs entering events.
  function params(name, p) {
    if (name === 'share' && ['native','copy_link'].includes(p.method)) {
      return {method:p.method, content_type:'website', item_id:'mina'};
    }

    if (name === 'site_transition' && ('kentaro_ballpark kikizake_university kominka_techo earthnumber 1minutes expression cratediggin premiumcuts chems suburbia_classica youkai sakanamushi sanreikotaiyoku bookkeeping omochi_touch design_lineage beforeweeat konokokinoko form_tone mosimo buncho buncho_game road_talk djkiyo jomon_yayoi kpp kuranpo keyboardinuts azumakagami').split(' ').includes(p.target_site_id))
      return {target_site_id:p.target_site_id};
    if (name === 'select_filter' && p.filter_name === 'project_theme' && ['all','music','expression','explore','life'].includes(p.filter_value))
      return {filter_name:'project_theme',filter_value:p.filter_value};
    return null;
  }
  function tag() { window.dataLayer.push(arguments); }
  function publish(name, fields) {
    if (stopped || failed || document.prerendering || choice() !== 'granted') {
      if (started && choice() !== 'granted') stop();
      return false;
    }
    tag('event', name, {...page, ...fields, send_to:measurement});
    return true;
  }
  window.minaTrack = (name, p = {}) => {
    try {
      if (!started || name === 'page_view') return false;
      const safe = params(name, p);
      return safe !== null && publish(name, safe);
    } catch { return false; }
  };
  function start() {
    if (started || stopped || failed || document.prerendering || choice() !== 'granted') return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied', personalization_storage:'denied'});
    tag('set',{...page, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, ads_data_redaction:true, url_passthrough:false});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tagScript = document.createElement('script');
    tagScript.async = true;
    tagScript.referrerPolicy = 'no-referrer';
    tagScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
    tagScript.onerror = () => { failed = true; stop(); refresh(); };
    document.head.appendChild(tagScript);
    publish('page_view', {});
  }
  function button(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mina-choice';
    b.textContent = label;
    return b;
  }
  const toggle = button('アクセス解析の設定');
  const details = document.createElement('span');
  details.className = 'mina-details';
  details.hidden = true;
  details.id = 'mina-analytics-details';
  toggle.setAttribute('aria-controls',details.id);
  toggle.setAttribute('aria-expanded','false');
  const yes = button('許可する'), no = button('許可しない');
  details.append(' この作品の閲覧と操作を、サイト改善のためGoogle アナリティクスで集計します。許可するとCookieを使います。広告には利用しません。いつでも変更できます。 ',yes,' ',no);
  panel.append(toggle,details);
  function refresh() {
    const state = choice();
    if (state !== 'granted') stop();
    else try { start(); } catch { failed = true; stop(); }
    yes.disabled = state === 'blocked';
    toggle.setAttribute('aria-pressed',String(state === 'granted' && !failed && !stopped));
    toggle.textContent = 'アクセス解析の設定　' + (failed ? '読込失敗' : state !== 'granted' ? 'オフ' :
      stopped ? '次の表示からオン' : 'オン');
  }
  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded',String(!details.hidden));
    refresh();
  });
  function choose(value) {
    try {
      if (value === 'denied' || choice() !== 'blocked') localStorage.setItem(consent,value);
    } catch { stop(); }
    details.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    refresh();
    toggle.focus();
  }
  yes.addEventListener('click', () => choose('granted'));
  no.addEventListener('click', () => choose('denied'));
  ['pageshow','storage','popstate','hashchange'].forEach(e => window.addEventListener(e,refresh));
  ['visibilitychange','prerenderingchange'].forEach(e => document.addEventListener(e,refresh));
  refresh();
})();
