/* MINA Official — Thoroughbred Story. No tag, analytics cookie or ping before opt-in. */
(() => {
  'use strict';
  const host = 'https://djnaoyaman.github.io';
  const measurement = 'G-H8FLV1B8H1', container = 'GTM-5C8NB8QH';
  const site = 'thoroughbred_story';
  const base = '/thoroughbred-story/';
  const normalize = () => location.pathname.replace(/\/index\.html$/, '/');
  const path = normalize();
  if (location.origin !== host || window.top !== window.self || !path.startsWith(base) ||
      window.__minaOfficial || window.gtag || window.google_tag_manager ||
      document.querySelector('script[src*="googletagmanager.com/"]')) return;

  // The information page only manages the choice. 404 and unknown routes are inert.
  const slug = path.slice(base.length);
  const settings = slug === 'privacy/';
  const listed = /^(?:(?:films|gold-ship|oguri-cap|orfevre|horse-(?:0[3-689]|[1-9][0-9]|1[0-9][0-9]|20[0-2]))\/)?$/;
  if ((!settings && !listed.test(slug)) ||
      document.querySelector('link[rel="canonical"]')?.href !== host + path) return;
  const panel = document.querySelector('#privacy-dialog [data-mina-consent]');
  const yes = panel?.querySelector('[data-choice="granted"]');
  const no = panel?.querySelector('[data-choice="denied"]');
  const status = panel?.querySelector('[data-consent-state]');
  if (!yes || !no || !status) return;
  window.__minaOfficial = true;
  const consent = 'mina:consent:' + site + ':v1';
  const disable = 'ga-disable-' + measurement;
  const item = slug.slice(0, -1) || 'index';
  const page = Object.freeze({
    site_id: site, site_category: 'sports',
    content_group: !slug ? 'home' : slug === 'films/' ? 'films' : 'horse',
    content_id: item, page_location: host + path, page_referrer: '',
    page_title: 'サラブレッド・ストーリー | ' + item
  });
  const internal = ['mina:production','mina:opt-out','mina_internal','mina_analytics_disabled',
                    'mina.kpp.internal','kpp_internal','mina.kikizake.internal','buncho.analytics.qa',
                    'mina:preview','mina_no_track','sanrei_analytics_debug','mina:qa','mina:debug',
                    'mina:internal','mina:production:thoroughbred_story'];
  let started = false, stopped = false, failed = false, storageError = false;
  const on = value => /^(1|true|yes|on)$/i.test(String(value || '').trim());
  function choice() {
    try {
      const query = new URLSearchParams(location.search);
      if (on(query.get('mina_no_track'))) {
        localStorage.setItem('mina:production:thoroughbred_story','1');
        localStorage.setItem(consent,'denied');
        return 'blocked';
      }
      if ([...query.keys()].some(k => /^(?:qa|debug|preview|test|analytics|release|mina[:_](?:preview|internal|production|debug|qa|test)|gtm|gtag)(?:$|[_-])/i.test(k)) ||
          query.get('via') === 'test' || /^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash)) {
        sessionStorage.setItem('mina:production:thoroughbred_story','1');
        return 'blocked';
      }
      if (storageError || location.origin !== host || normalize() !== path || navigator.webdriver ||
          navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
          window.minaOptOut || window.__MINA_INTERNAL__ || window['ga-disable-G-PT03XG7KQR'] ||
          (window[disable] && !stopped) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && k !== disable && window[k]) ||
          internal.some(k => on(localStorage.getItem(k)) || on(sessionStorage.getItem(k))) ||
          localStorage.getItem('analytics_consent') === 'denied' ||
          sessionStorage.getItem('analytics_consent') === 'denied' ||
          query.get('analytics_consent') === 'denied' ||
          /(?:^|;\s*)(?:(?:mina_internal|mina_analytics_disabled|kpp_internal|mina:production|mina:opt-out|mina:preview|mina_no_track)=(?:1|true|on|yes)|analytics_consent=denied)(?:;|$)/.test(document.cookie) ||
          [...query.keys()].some(k => /^mina[:_](?:no[-_]?track|opt[-_]?out|analytics[-_]?disabled)(?:$|[_-])/i.test(k))) return 'blocked';
      return localStorage.getItem(consent) === 'granted' ? 'granted' : 'denied';
    } catch { return 'blocked'; }
  }
  function stop() {
    if (started) {
      window[disable] = true;
      stopped = true;
    }
  }
  function tag() { window.dataLayer.push(arguments); }
  function start() {
    if (settings || started || stopped || failed || document.prerendering || choice() !== 'granted') return;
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
    tag('event', 'page_view', {...page, send_to:measurement});
  }
  function refresh() {
    const state = choice();
    if (state !== 'granted') stop();
    else try { start(); } catch { failed = true; stop(); }
    yes.disabled = state === 'blocked';
    no.disabled = false;
    yes.setAttribute('aria-pressed', String(state === 'granted'));
    no.setAttribute('aria-pressed', String(state !== 'granted'));
    status.textContent = storageError ? '設定を保存できませんでした。このページでは集計しません。' :
      state === 'blocked' ? 'このブラウザではアクセス解析を停止しています。' :
      state !== 'granted' ? 'アクセス解析はオフです。' :
      failed ? '計測機能を読み込めませんでした。' :
      (settings || stopped) ? '次に開く記事や一覧から集計します。' : 'アクセス解析はオンです。';
  }
  function choose(value) {
    if (value === 'granted' && choice() === 'blocked') return;
    try { localStorage.setItem(consent, value); }
    catch { storageError = true; stop(); }
    refresh();
  }
  yes.addEventListener('click', () => choose('granted'));
  no.addEventListener('click', () => choose('denied'));
  ['pageshow','storage','popstate','hashchange'].forEach(e => window.addEventListener(e,refresh));
  ['visibilitychange','prerenderingchange'].forEach(e => document.addEventListener(e,refresh));
  refresh();
})();
