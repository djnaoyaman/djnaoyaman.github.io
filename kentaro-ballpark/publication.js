'use strict';
(() => {
  const get = id => document.getElementById(id);
  const url = get('public-url').href;
  const note = get('share-note');
  // The game has no tracking tag. Only fixed choices can reach an opt-in common adapter.
  const live = location.origin === 'https://djnaoyaman.github.io' &&
    /^\/kentaro-ballpark\/(?:index\.html)?$/.test(location.pathname);
  const modes = ['typing','keyboard','programming','league','quiz'];
  const signal = (event, extra = {}) => {
    if (!live || navigator.webdriver || window.minaOptOut || navigator.globalPrivacyControl) return;
    const detail = {event, site_id:'kentaro_ballpark', site_category:'game', content_group:'game', ...extra};
    document.dispatchEvent(new CustomEvent('mina:activity', {detail}));
  };
  window.ballparkRound = (event, mode) => {
    if (['game_start','game_complete'].includes(event) && modes.includes(mode))
      signal(event, {game_mode:mode});
  };
  get('mina-link').addEventListener('click', () => signal('site_transition', {target_site_id:'mina'}));
  const manual = () => {
    get('keep-url').open = true;
    const link = get('public-url');
    link.focus();
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    note.textContent = '下のURLを選んでコピーしてください。';
  };
  const copy = get('copy-link');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(url);
      note.textContent = 'ゲームのURLをコピーしました。';
      signal('share', {method:'copy_link'});
    } catch { manual(); }
  });
  const share = get('send-link');
  if (typeof navigator.share === 'function') {
    share.hidden = false;
    share.addEventListener('click', async () => {
      note.textContent = '';
      try {
        await navigator.share({title:document.title, url});
        signal('share', {method:'native'});
      } catch (error) { if (error.name !== 'AbortError') manual(); }
    });
  }
  const top = get('ballpark-top');
  top.hidden = false;
  top.addEventListener('click', () => {
    get('game').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (get('opening')) {
      get('opening-state').firstChild.textContent = '読み込みが途中で止まりました。通信を確かめて、';
      return;
    }
    signal('page_view');
  }, {once:true});
})();
