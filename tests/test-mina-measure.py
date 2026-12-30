"""Local-only MINA measurement regression test. Never downloads or executes Google code."""
import json
import mimetypes
import os
import shutil
from pathlib import Path
import re
import tempfile
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
GAME = 'https://djnaoyaman.github.io/kentaro-ballpark/'
CONSENT = 'mina:consent:kentaro_ballpark:v1'
CANARY = 'DONT_SHARE_TEST_INPUT'
SCRIPT = (ROOT / 'mina-measure.js').read_text()
# Only for an unpublished adapter under development. CI requires the actual configuration.
if os.environ.get('QA_FAKE_IDS') == '1':
    SCRIPT = re.sub(r"\bGTM_ID\s*=\s*''", "GTM_ID = 'GTM-TEST1234'", SCRIPT)
    SCRIPT = re.sub(r"\bGA4_ID\s*=\s*''", "GA4_ID = 'G-TEST123456'", SCRIPT)
GTM = re.search(r"""['"](GTM-[A-Z0-9]+)['"]""", SCRIPT).group(1)
GA4 = re.search(r"""['"](G-[A-Z0-9]+)['"]""", SCRIPT).group(1)
BASE = dict(site_id='kentaro_ballpark', site_category='game', content_group='game',
            page_title='MINA | Baseball Typing', page_location=GAME, page_referrer='')


class Fixture:
    def __init__(self, browser, *, granted=False, setup=''):
        self.tags, self.errors, self.offline_file = [], [], None
        self.adapter = SCRIPT
        self.ctx = browser.new_context(service_workers='block', reduced_motion='reduce',
                                       user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36')
        self.ctx.route('**/*', self.serve)
        self.ctx.add_init_script("""
          window.violations=[];
          document.addEventListener('securitypolicyviolation',e=>violations.push(e.blockedURI));
          Object.defineProperty(navigator,'webdriver',{configurable:true,value:false});
          Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}});
          Object.defineProperty(navigator,'share',{value:async()=>{}});
          if (location.protocol.startsWith('http')) {
            localStorage.setItem('kentaro.baseball.v1','{"audio":false,"music":false,"soundRevision":2}');
          }
        """ + (f"localStorage.setItem('{CONSENT}','granted');" if granted else '') + setup)
        self.page = self.ctx.new_page()
        self.page.set_default_timeout(7500)
        self.page.on('pageerror', lambda ex: self.errors.append(str(ex)))

    def serve(self, route):
        # Synthetic origins are fully served from the checkout, never from the Internet.
        req = route.request
        url = urlsplit(req.url)
        if url.scheme == 'file' and req.url == self.offline_file:
            return route.continue_()
        if url.hostname in ('djnaoyaman.github.io', 'preview.invalid'):
            if req.is_navigation_request():
                file = ROOT / (('index.html' if url.path == '/' else url.path.lstrip('/'))
                               if url.path in ('/', '/profile.html', '/mina.html', '/inquiry.html')
                               else 'kentaro-ballpark/index.html')
            elif url.path == '/mina-measure.js':
                return route.fulfill(content_type='application/javascript', body=self.adapter)
            else:
                file = ROOT / url.path.lstrip('/')
            if file.is_file() and ROOT in file.resolve().parents:
                return route.fulfill(content_type=mimetypes.guess_type(file)[0] or 'text/plain',
                                     body=file.read_bytes())
            if url.path == '/favicon.ico':
                return route.fulfill(status=204, body='')
        elif req.url == 'https://www.googletagmanager.com/gtm.js?id=' + GTM:
            self.tags.append(req.url)
            if req.headers.get('referer'):
                self.errors.append('Referrer sent to GTM')
            # Signal execution in the document so the wait does not require unsafe-eval.
            return route.fulfill(content_type='application/javascript',
                                 body='document.documentElement.dataset.minaMockLoaded="true";')
        self.errors.append('unexpected request: ' + req.url[:130])
        route.abort()

    def events(self):
        layer = json.loads(self.page.evaluate('JSON.stringify(window.dataLayer || [])'))
        payload = json.dumps(layer, ensure_ascii=False)
        for forbidden in [CANARY, '賢太郎', 'けんたろう', 'example.invalid', 'private=']:
            assert forbidden not in payload, f'Leaked {forbidden} into data layer'
        return [x for x in layer if isinstance(x, dict) and x.get('event')
                and not x['event'].startswith('gtm.')]

    def finish(self):
        assert not self.page.evaluate('window.violations'), self.page.evaluate('window.violations')
        assert not self.errors, self.errors
        self.ctx.close()


def first_course(p):
    p.locator('.mode').first.click()
    p.locator('[data-a=length][data-v="3"]').click()
    p.locator('.br-start [data-a=start]').click()
    p.keyboard.type(CANARY.lower())
    for _ in range(48):
        p.wait_for_selector('#btHelp b, .result')
        if p.locator('.result').count():
            p.locator('.result [data-a=home]').click()
            return
        key = p.locator('#btHelp b').inner_text().split()[-1].lower()
        p.keyboard.press(key)
    raise AssertionError('Opening typing course did not finish')


def reader(browser):
    fixture = Fixture(browser)
    p = fixture.page
    p.goto(GAME + '?private=' + CANARY + '#private', referer='https://example.invalid/' + CANARY)
    toggle = p.locator('#mina-consent')
    expect(toggle).not_to_be_checked()
    p.evaluate("window.ballparkRound('game_start','quiz')")
    assert not fixture.tags and not fixture.events()
    toggle.check()
    expect(p.locator('html')).to_have_attribute('data-mina-mock-loaded', 'true', timeout=7500)
    pv = dict(BASE, event='page_view')
    assert len(fixture.tags) == 1 and fixture.events() == [pv], fixture.events()
    assert p.evaluate("""() => {
      const [consent, settings, boot] = dataLayer;
      return consent[0]==='consent' && consent[1]==='default' && consent[2].analytics_storage==='granted' &&
        ['ad_storage','ad_user_data','ad_personalization'].every(k=>consent[2][k]==='denied') &&
        settings[0]==='set' && ['send_page_view','allow_google_signals','allow_ad_personalization_signals']
          .every(k=>settings[1][k]===false) && boot.event==='gtm.js';
    }""")
    # Repeated UI actions, rejected payloads and history changes must not add a second PV.
    p.evaluate("""() => {
      document.title='DONT_SHARE_TEST_INPUT';
      location.hash='DONT_SHARE_TEST_INPUT';
      for (const detail of [
        {event:'page_view'}, {event:'unknown'}, {event:'game_start',game_mode:'DONT_SHARE_TEST_INPUT'},
        {event:'share',method:'DONT_SHARE_TEST_INPUT'}, {event:'site_transition',target_site_id:'not_mina'}
      ]) document.dispatchEvent(new CustomEvent('mina:activity',{detail:{site_id:'kentaro_ballpark',...detail}}));
    }""")
    assert fixture.events() == [pv]
    first_course(p)
    p.locator('#copy-link').click()
    expect(p.locator('#share-note')).to_contain_text('コピーしました')
    p.locator('#send-link').click()
    p.evaluate("""() => {
      const link=document.getElementById('mina-link');
      link.addEventListener('click',e=>e.preventDefault(),{once:true});
      link.click();
    }""")
    expected = [pv, dict(BASE, event='game_start', game_mode='typing'),
                dict(BASE, event='game_complete', game_mode='typing'),
                dict(BASE, event='share', method='copy_link'), dict(BASE, event='share', method='native'),
                dict(BASE, event='site_transition', target_site_id='mina')]
    assert fixture.events() == expected, fixture.events()
    p.goto(GAME+'index.html?private='+CANARY)
    expect(toggle).to_be_checked()
    expect(p.locator('html')).to_have_attribute('data-mina-mock-loaded', 'true', timeout=7500)
    assert fixture.events() == [pv] and len(fixture.tags) == 2
    toggle.uncheck()
    before = fixture.events()
    p.evaluate("window.ballparkRound('game_complete','quiz')")
    assert fixture.events() == before
    assert p.evaluate("localStorage.getItem('"+CONSENT+"')") == 'denied'
    p.reload()
    expect(toggle).not_to_be_checked()
    assert not fixture.events() and len(fixture.tags) == 2
    fixture.finish()
    print('PASS opt-in, one PV per page, real typing round, share, navigation, privacy and withdrawal')


def exclusions(browser):
    probes = [
        ('?qa=1',''), ('?preview=1',''), ('?gtm_debug=x',''), ('?release=abc',''),
        ('?mina_no_track=1',''), ('unpublished.html',''),
        ('https://preview.invalid/kentaro-ballpark/',''), (GAME.replace('.io/', '.io:8443/'),''),
        (GAME.replace('https:', 'http:'),''),
        ('',"Object.defineProperty(navigator,'webdriver',{value:true})"),
        ('',"Object.defineProperty(navigator,'globalPrivacyControl',{value:true})"),
        ('',"Object.defineProperty(navigator,'doNotTrack',{value:'1'})"),
        ('','window.minaOptOut=true'),
        ('',f"window['ga-disable-{GA4}']=true"),
        ('',"localStorage.setItem('mina:opt-out','1')"),
        ('',"localStorage.setItem('mina:production','true')"),
    ]
    for suffix, setup in probes:
        fixture = Fixture(browser, granted=True, setup=setup)
        p = fixture.page
        if suffix.startswith('http:'):
            # Chrome can upgrade github.io to HTTPS before our request interceptor runs.
            # Pass the exact HTTP origin to the unmodified adapter as its lexical location.
            fixture.adapter = '((location)=>{\n' + SCRIPT + '\n})(new URL(' + json.dumps(suffix) + '));'
            p.goto(GAME)
            assert not p.evaluate('window.minaMeasureReady')
        else:
            p.goto(suffix if suffix.startswith('http') else GAME + suffix)
        if 'mina_no_track' in suffix:
            p.goto(GAME)
            p.reload()
        expect(p.locator('.mode')).to_have_count(5)
        p.evaluate("window.ballparkRound('game_start','keyboard')")
        assert not fixture.tags and not fixture.events(), (suffix, setup)
        fixture.finish()
    print(f'PASS {len(probes)} exclusion cases, zero GTM requests even with consent pre-set')


def root_gate(browser):
    """Same-origin tab transitions must retain production exclusion across both real adapters."""
    portal = 'https://djnaoyaman.github.io/'
    common = "localStorage.setItem('mina:consent:mina:v1','granted');"
    marker = "sessionStorage.getItem('mina:preview')==='1' && sessionStorage.getItem('mina:production')==='1'"
    no_production = "['mina:preview','mina:production'].every(k=>!sessionStorage.getItem(k)&&!localStorage.getItem(k))"
    def event_count(p):
        return p.evaluate("Array.from(window.dataLayer||[]).filter(x=>x[0]==='event'||(x.event&&x.event!=='gtm.js')).length")
    def blocked(fixture, url):
        p = fixture.page
        p.goto(url)
        assert not fixture.tags and event_count(p) == 0, url
    for starting, other in [(GAME, portal), (portal, GAME)]:
        for marker_url in ['?PREVIEW=1', '?gtm_auth=1', '?via=TEST', '#/route?test=1',
                           '#%2Froute%3Fpreview%3D1', '#preview=1']:
            fixture = Fixture(browser, granted=True, setup=common)
            blocked(fixture, starting + marker_url)
            fixture.page.wait_for_function(marker)
            blocked(fixture, other)
            blocked(fixture, starting)
            fixture.finish()
        for setup in ["localStorage.setItem('analytics_consent','denied');",
                      "sessionStorage.setItem('analytics_consent','denied');",
                      "document.cookie='analytics_consent=denied; path=/';",
                      "sessionStorage.setItem('mina:preview','1');",
                      "Object.defineProperty(navigator,'userAgent',{value:'HeadlessChrome'});"]:
            fixture = Fixture(browser, granted=True, setup=common + setup)
            blocked(fixture, starting)
            fixture.finish()
        for refusal in ['?mina_no_track=0','?mina_no_track=','?mina_no_track_extra=1',
                        '?analytics_consent=denied','?mina:opt-out=1','?mina_no_track=1']:
            fixture = Fixture(browser, granted=True, setup=common)
            blocked(fixture, starting + refusal)
            p = fixture.page
            assert p.evaluate(no_production), refusal
            if refusal == '?mina_no_track=1':
                assert p.evaluate("localStorage.getItem('mina:opt-out')==='1'")
                blocked(fixture, other)
                assert p.evaluate(no_production)
            else:
                p.goto(other)
                expect(p.locator('html')).to_have_attribute('data-mina-mock-loaded', 'true')
                assert len(fixture.tags)==1 and event_count(p)==1
            fixture.finish()
        fixture = Fixture(browser, granted=True, setup=common)
        p = fixture.page
        p.goto(starting+'?private='+CANARY+'#private')
        expect(p.locator('html')).to_have_attribute('data-mina-mock-loaded', 'true')
        assert len(fixture.tags)==1 and event_count(p)==1 and p.evaluate(no_production)
        assert CANARY not in p.evaluate("JSON.stringify(window.dataLayer||[])")
        p.evaluate("location.hash='preview=1'")
        p.wait_for_function(marker)
        p.evaluate("location.hash=''")
        if starting == GAME:
            p.evaluate("window.ballparkRound('game_start','quiz')")
        else:
            p.evaluate("window.minaTrack('share',{method:'copy_link'})")
        assert len(fixture.tags)==1 and event_count(p)==1
        fixture.finish()
    print('PASS root portal and game: shared tab exclusions, legacy refusal, normal readers and post-consent suppression')


def portable(browser):
    fixture = Fixture(browser)
    p = fixture.page
    p.goto(GAME)
    p.locator('[data-a=help]').click()
    with tempfile.TemporaryDirectory() as temp:
        with p.expect_download() as dl:
            p.locator('[data-a=offline]').click()
        file = Path(temp) / 'game.html'
        dl.value.save_as(file)
        assert GTM not in file.read_text() and 'googletagmanager.com' not in file.read_text()
        fixture.offline_file = file.as_uri()
        p.goto(fixture.offline_file)
        expect(p.locator('.mode')).to_have_count(5)
        assert not fixture.tags and not fixture.events()
    fixture.finish()
    print('PASS offline file contains no Google tag or container ID')


with sync_playwright() as pw:
    engine = os.environ.get('QA_ENGINE', 'chromium')
    # Unused local port as a second line of defence should an unhandled request slip through.
    browser = getattr(pw, engine).launch(proxy={'server':'http://127.0.0.1:1'},
        executable_path=pw.webkit.executable_path if engine == 'webkit'
        else os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'))
    try:
        reader(browser)
        exclusions(browser)
        root_gate(browser)
        portable(browser)
    finally:
        browser.close()
