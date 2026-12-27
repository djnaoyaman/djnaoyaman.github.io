'use strict';
(() => {
  // This bridge never initializes a tag. Consent, exclusions and delivery belong to the loader.
  if (window.__minaPortalLinks) return;
  window.__minaPortalLinks = true;
  // Exact, public destinations only. No health-related selection, query, referrer or raw path.
  const projects = new Map([
    ['/1minutes/', '1minutes'],
    ['/beforeweeat/', 'beforeweeat'],
    ['/bookkeeping/', 'bookkeeping'],
    ['/bpc-site/', 'road_talk'],
    ['/buncho-ureshi/', 'buncho'],
    ['/buncho-ureshi/game/', 'buncho_game'],
    ['/chems/', 'chems'],
    ['/cratediggin/', 'cratediggin'],
    ['/design-lineage/', 'design_lineage'],
    ['/djkiyo/', 'djkiyo'],
    ['/earthnumber/', 'earthnumber'],
    ['/form_tone/', 'form_tone'],
    ['/gooooooooood_expression/', 'expression'],
    ['/jomon-yayoi/', 'jomon_yayoi'],
    ['/kentaro-ballpark/', 'kentaro_ballpark'],
    ['/keyboardinuts/', 'keyboardinuts'],
    ['/kikizake-university/', 'kikizake_university'],
    ['/kominka-techo/', 'kominka_techo'],
    ['/konokokinoko/', 'konokokinoko'],
    ['/kpp/', 'kpp'],
    ['/kuranpo/', 'kuranpo'],
    ['/kuranpo/azumakagami/', 'azumakagami'],
    ['/mosimo/', 'mosimo'],
    ['/omochi-touch/', 'omochi_touch'],
    ['/premiumcuts/', 'premiumcuts'],
    ['/sakanamushi/', 'sakanamushi'],
    ['/sanreikotaiyoku/', 'sanreikotaiyoku'],
    ['/suburbia-classica/', 'suburbia_classica'],
    ['/youkai/', 'youkai'],
  ]);
  document.addEventListener('click', event => {
    try {
      const anchor = event.target?.closest?.('a[href]');
      if (!anchor || event.defaultPrevented || anchor.hasAttribute('download')) return;
      const dest = new URL(anchor.getAttribute('href'), location.href);
      if (dest.origin !== location.origin) return;
      const target = projects.get(dest.pathname.replace(/\/index\.html$/, '/'));
      if (target) window.minaTrack?.('site_transition', {target_site_id: target});
    } catch { /* Navigation must work even when measurement fails. */ }
  });
})();
