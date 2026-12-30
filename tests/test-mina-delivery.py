"""Offline payload checks by default. --live loads published tag JS only, never contacts collectors."""
import argparse
from collections import Counter
import mimetypes
import os
from pathlib import Path
import re
import shutil
import time
from urllib.parse import parse_qs, unquote_plus, urlencode, urlsplit
from urllib.request import build_opener, HTTPRedirectHandler

ROOT = Path(__file__).resolve().parents[1]
GAME = 'https://djnaoyaman.github.io/kentaro-ballpark/'
HOST = 'www.googletagmanager.com'
TITLE = 'MINA | Baseball Typing'
CANARY = 'MINA_TEST_INPUT_527'
REQUIRED = {
    'page_view': {},
    'game_start': {'ep.game_mode': 'typing'},
    'game_complete': {'ep.game_mode': 'typing'},
    'share': {'ep.method': 'copy_link'},
    'site_transition': {'ep.target_site_id': 'mina'},
}


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


def safe(text):
    for _ in range(3):
        check(not any(x.lower() in text.lower() for x in
                      (CANARY, 'private=', 'example.invalid', '賢太郎', 'けんたろう')),
              'Private input in outgoing request')
        text = unquote_plus(text)


def parse_hits(query, body, measurement):
    """GA4 can batch several newline-separated events behind a common query string."""
    safe(query + '\n' + body)
    hits = []
    for row in body.strip().splitlines() or ['']:
        fields = parse_qs(query + '&' + row, keep_blank_values=True)
        check(fields.get('tid') == [measurement], 'Collector destination mismatch')
        check(fields.get('dl') == [GAME], 'Unexpected page location')
        check(fields.get('dt') == [TITLE], 'Unexpected page title')
        check(not any(fields.get('dr', [])) and 'uid' not in fields, 'Unexpected referrer or user ID')
        check(len(fields.get('en', [])) == 1, 'Missing event name')
        name = fields['en'][0]
        check(name in REQUIRED or name in ('user_engagement', 'first_visit', 'session_start'),
              'Unregistered event')
        if name in REQUIRED:
            required = {'ep.site_id': 'kentaro_ballpark', 'ep.site_category': 'game', **REQUIRED[name]}
            check(fields.get('ep.content_group', fields.get('cg1')) == ['game'], 'Wrong content group')
            for key, value in required.items():
                check(fields.get(key) == [value], 'Missing or invalid ' + key + ' on ' + name)
            for key in ('ep.game_mode', 'ep.method', 'ep.target_site_id'):
                check(key in required or not any(fields.get(key, [])), 'Stale event parameter ' + key)
            hits.append(name)
    return hits


def verify(hits):
    for event in REQUIRED:
        check(hits.count(event) == 1, 'Expected one ' + event + ', saw ' + str(hits.count(event)))


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError('Tag script redirect refused')


def script_url(url, ids):
    req = urlsplit(url)
    check(req.scheme == 'https' and req.netloc == HOST and req.path in ids, 'Unapproved script origin')
    check(parse_qs(req.query, keep_blank_values=True).get('id') == [ids[req.path]], 'Unapproved tag ID')
    # Always reconstruct from the local configuration. Never forward browser URL, headers or cookies.
    return 'https://' + HOST + req.path + '?id=' + ids[req.path]


def offline():
    ids = {'/gtm.js': 'GTM-FIXTURE', '/gtag/js': 'G-FIXTURE'}
    url = 'https://' + HOST + '/gtm.js?id=GTM-FIXTURE'
    check(script_url(url + '&cx=c', ids) == url, 'Script URL normalization failed')
    args = urlencode({'tid':'G-FIXTURE', 'dl':GAME, 'dt':TITLE, 'ep.site_id':'kentaro_ballpark',
                      'ep.site_category':'game', 'ep.content_group':'game'})
    rows = [urlencode({'en':event, **fields}) for event, fields in REQUIRED.items()]
    hits = parse_hits(args + '&' + rows[0], '', 'G-FIXTURE')
    hits += parse_hits(args, '\n'.join(rows[1:]), 'G-FIXTURE')
    verify(hits)
    for bad in [lambda: verify(hits + ['page_view']),
                lambda: parse_hits(args, 'en=page_view&ep.text=' + CANARY, 'G-FIXTURE'),
                lambda: parse_hits(args, 'en=page_view', 'G-OTHER'),
                lambda: script_url(url.replace(HOST, HOST + '.invalid'), ids),
                lambda: script_url(url + '&id=GTM-OTHER', ids),
                lambda: script_url(url.replace('/gtm.js', '/collect'), ids)]:
        try:
            bad()
        except ValueError:
            continue
        raise AssertionError('Negative fixture unexpectedly accepted')
    print('PASS offline fixtures for batched hits, personal data, duplicates, tag ID and host restrictions')


def delivery():
    from playwright.sync_api import sync_playwright
    config = (ROOT / 'mina-measure.js').read_text()
    ids = {}
    for key, path, prefix in [('GTM_ID', '/gtm.js', 'GTM-'), ('GA4_ID', '/gtag/js', 'G-')]:
        m = re.search(key + r"""\s*=\s*['"](""" + prefix + r"""[A-Z0-9]+)['"]""", config)
        check(m and not m[1].startswith(prefix + 'TEST'), 'Verified public ' + key + ' required')
        ids[path] = m[1]
    ids['/gtag/destination'] = ids['/gtag/js']
    errors, hits, tags = [], [], {}
    opener = build_opener(NoRedirect())

    def route(r):
        req = r.request
        url = urlsplit(req.url)
        try:
            if url.netloc == 'djnaoyaman.github.io' and url.scheme == 'https':
                path = url.path
                if path == '/kentaro-ballpark/':
                    path += 'index.html'
                check(path == '/mina-measure.js' or path.startswith('/kentaro-ballpark/'),
                      'Unexpected local request')
                file = (ROOT / path.lstrip('/')).resolve()
                check(file.is_file() and ROOT in file.parents, 'Bad fixture path')
                return r.fulfill(body=file.read_bytes(), content_type=mimetypes.guess_type(path)[0])
            safe(req.url)
            check(not req.headers.get('referer'), 'Referrer sent with measurement')
            if req.resource_type == 'script':
                src = script_url(req.url, ids)
                if src not in tags:
                    with opener.open(src, timeout=15) as response:
                        check(response.status == 200 and response.geturl() == src and
                              'javascript' in response.headers.get_content_type(), 'Invalid published script')
                        tags[src] = response.read()
                return r.fulfill(body=tags[src], content_type='application/javascript',
                                 headers={'Access-Control-Allow-Origin':'*'})
            check(url.scheme == 'https' and url.path == '/g/collect' and
                  re.fullmatch(r'([a-z0-9-]+\.)*(google-analytics\.com|analytics\.google\.com)', url.netloc),
                  'Unexpected third-party request blocked')
            if req.method != 'OPTIONS':
                body = (req.post_data_buffer or b'').decode('utf-8')
                hits.extend(parse_hits(url.query, body, ids['/gtag/js']))
            return r.fulfill(status=204, body='', headers={'Access-Control-Allow-Origin':'https://djnaoyaman.github.io',
                'Access-Control-Allow-Credentials':'true', 'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
                'Access-Control-Allow-Headers':'content-type'})
        except Exception as error:
            # No raw URLs, headers, cookie values, identifiers or request bodies in logs.
            if url.netloc == HOST and url.path in ids:
                print('Failed script check:', url.path)
            if url.path == '/g/collect':
                print('Expected params present:', sorted(set(parse_qs(url.query)) &
                      {'tid','dl','dt','dr','en','ep.site_id','ep.site_category','ep.content_group',
                       'cg1','ep.game_mode','ep.method','ep.target_site_id'}))
            errors.append(str(error) if type(error) is ValueError else type(error).__name__)
            r.abort()

    with sync_playwright() as pw:
        chrome = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),
                                     proxy={'server':'http://127.0.0.1:1'})
        try:
            ctx = chrome.new_context(service_workers='block', reduced_motion='reduce',
                                     user_agent='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36')
            ctx.route('**/*', route)  # Never use route.continue_ or route.fetch.
            ctx.add_init_script("""
                Object.defineProperty(navigator,'webdriver',{value:false});
                Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}});
                localStorage.setItem('mina:consent:kentaro_ballpark:v1','granted');
                localStorage.setItem('kentaro.baseball.v1','{"audio":false,"music":false,"soundRevision":2}');
            """)
            p = ctx.new_page()
            p.goto(GAME + '?private=' + CANARY, referer='https://example.invalid/' + CANARY)
            p.evaluate("""canary => {
              window.ballparkRound('game_start','typing');
              window.ballparkRound('game_complete','typing');
              document.dispatchEvent(new CustomEvent('mina:activity',{detail:{
                site_id:'kentaro_ballpark',event:'game_start',game_mode:canary}}));
              document.getElementById('copy-link').click();
              const link=document.getElementById('mina-link');
              link.addEventListener('click',e=>e.preventDefault(),{once:true});
              link.click();
            }""", CANARY)
            # Wait for GA transport batching plus a quiet interval to catch duplicate automatic PVs.
            start = time.monotonic()
            while not errors and time.monotonic() - start < 28:
                p.wait_for_timeout(300)
                if set(hits) == set(REQUIRED):
                    p.wait_for_timeout(3500)
                    break
            ctx.close()
            print('Loaded script paths:', [urlsplit(src).path for src in tags], 'verified events:', dict(Counter(hits)))
            check(not errors, ', '.join(sorted(set(errors))))
            verify(hits)
            print('PASS local game + published tag JS. Intercepted and discarded', dict(Counter(hits)))
        finally:
            chrome.close()


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--live', action='store_true', help='Fetch approved tag scripts. No collector egress.')
    options = cli.parse_args()
    offline()
    if options.live:
        delivery()
