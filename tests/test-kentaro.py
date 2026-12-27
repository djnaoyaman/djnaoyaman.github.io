"""Exercise the real route from the MINA gallery. Third-party requests never leave the browser."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
import mimetypes, os, shutil, tempfile, sys

root = Path(__file__).resolve().parents[1]
mina = 'https://djnaoyaman.github.io/'
target = mina + 'kentaro-ballpark/'
name = '賢太郎のタイピング甲子園'
live = '--live' in sys.argv
engine = os.environ.get('QA_ENGINE', 'chromium')
debug = os.environ.get('QA_CAPTURE')
errors = []


def route(r):
    u = urlsplit(r.request.url)
    if u.scheme in ('data', 'file', 'blob'):
        return r.continue_()
    if u.hostname != 'djnaoyaman.github.io' or u.scheme != 'https':
        return r.abort()
    if live:
        return r.continue_()
    path = root / u.path.lstrip('/')
    if path.is_dir():
        path = path / 'index.html'
    if not path.is_file():
        return r.fulfill(status=404, body=(root / '404.html').read_bytes(), content_type='text/html')
    return r.fulfill(body=path.read_bytes(), content_type=mimetypes.guess_type(path)[0] or 'text/plain')


def page_in(browser, **options):
    context = browser.new_context(reduced_motion='reduce', service_workers='block', **options)
    context.route('**/*', route)
    context.add_init_script("""window.minaOptOut = true;
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
        writeText:async function(v){if(window.denyCopy)throw Error('denied');window.copied=v}
      }});
      Object.defineProperty(navigator,'share',{configurable:true,value:async function(o){window.shared=o}});
      window.blocks = [];
      document.addEventListener('securitypolicyviolation',e=>window.blocks.push(e.blockedURI));
    """)
    p = context.new_page()
    p.set_default_timeout(12000)
    p.on('pageerror', lambda ex: errors.append(str(ex)))
    return p


def home(p):
    expect(p).to_have_title(name)
    expect(p.get_by_role('heading',level=1,name=name)).to_have_count(1)
    expect(p.locator('button.mode')).to_have_count(5)
    p.locator('.art img').evaluate('img=>img.decode()')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert p.evaluate('window.blocks') == [], p.evaluate('window.blocks')


with sync_playwright() as pw, tempfile.TemporaryDirectory() as td:
    browser = pw.webkit.launch(executable_path=pw.webkit.executable_path) if engine == 'webkit' else pw.chromium.launch(
        executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'))
    page = page_in(browser, viewport={'width':1366,'height':768})
    page.goto(mina)
    card = page.locator('#project-kentaro-ballpark')
    expect(card.locator('.visit')).to_have_attribute('href', target)
    card.scroll_into_view_if_needed()
    card.locator('img').evaluate('img=>img.decode()')
    card.locator('.visit').click()
    expect(page).to_have_url(target)
    home(page)
    if debug:
        page.screenshot(path=debug+'/home.jpg', full_page=True)
    page.locator('#copy-link').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#share-note')).to_contain_text('コピーしました')
    assert page.evaluate('window.copied') == target
    page.locator('#ballpark-top').click()
    page.locator('.mode').first.click()
    expect(page.locator('#publication')).to_be_hidden()
    expect(page.locator('.br-base:not([disabled])')).to_have_count(1)
    page.keyboard.press('Escape')
    home(page)
    page.locator('[data-a=help]').click()
    with page.expect_download() as dl:
        page.locator('[data-a=offline]').click()
    offline = Path(td) / 'game.html'
    dl.value.save_as(offline)
    if debug:
        shutil.copy(offline, Path(debug) / 'offline-bat.html')
    assert not page.evaluate('window.blocks')
    page.goto(offline.as_uri())
    home(page)
    assert page.evaluate('document.querySelector(".art img").src.startsWith("data:image/webp")')
    page.goto(target + '__missing-launch-check__/')
    expect(page.locator('.error-links a').first).to_have_attribute('href', '/kentaro-ballpark/')
    page.locator('.error-links a').first.click()
    home(page)
    page.context.close()
    print('PASS MINA to game, keyboard copy, locked courses, portable HTML and 404 recovery')
    mobile = page_in(browser, user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148',
                     is_mobile=True, has_touch=True, viewport={'width':390,'height':844})
    mobile.goto(target + '?via=test#guide')
    for width, height in [(390,844),(844,390),(768,1024),(1024,768),(320,680)]:
        mobile.set_viewport_size({'width':width,'height':height})
        expect(mobile.locator('.pc-notice')).to_be_visible()
        expect(mobile.locator('button.mode')).to_have_count(0)
        assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if debug and width==390:
            mobile.screenshot(path=debug+'/phone.jpg', full_page=True)
    mobile.locator('#send-link').click()
    assert mobile.evaluate('window.shared.url') == target
    mobile.evaluate('window.denyCopy=true')
    mobile.locator('#copy-link').click()
    expect(mobile.locator('#public-url')).to_be_visible()
    assert mobile.evaluate('window.getSelection().toString()') == target
    assert not mobile.evaluate('window.blocks')
    assert not errors, errors
    print('PASS PC-only notice at 5 sizes, canonical sharing, clipboard fallback, no CSP violations')
    browser.close()
