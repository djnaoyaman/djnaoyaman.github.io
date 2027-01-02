"""Render local release files at their canonical URLs, with external traffic blocked."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote,quote
from pathlib import Path
import json,os
from risk import tree,HTML
cfg=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
root=Path(cfg['public_root']).resolve()
prefix=cfg['site_url']
site=urlsplit(prefix)
def serve(route):
    u=urlsplit(route.request.url)
    if u.netloc!=site.netloc or not u.path.startswith(site.path):
        return route.abort()
    file=(root/unquote(u.path[len(site.path):])).resolve()
    if file.is_dir():file=file/'index.html'
    if not file.is_relative_to(root) or not file.is_file():return route.fulfill(status=404,body='Missing')
    if route.request.resource_type=='media':
        return route.fulfill(status=204,body='')
    route.fulfill(path=file)
def controls(page):
    total=page.locator('.project:visible').count()
    assert total>=29, total
    page.locator('button[data-theme="music"]').click(timeout=7000)
    assert 0<page.locator('.project:visible').count()<total
    page.locator('button[data-theme="all"]').click(timeout=7000)
    assert page.locator('.project:visible').count()==total
def check_story_consent(browser, width):
    """Isolated local pages, with a stub for the tag. The container has no network."""
    with browser.new_context(viewport={'width':width,'height':860},service_workers='block',reduced_motion='reduce') as sandbox:
        seen=[]
        # Exercise the new range even in the isolated policy PR (before the first horse exists).
        story_root=root/'thoroughbred-story'
        fixture_page=(story_root/'horse-131/index.html').read_text()
        fixture_urls={}
        for number in (132,202,203):
            if not (story_root/f'horse-{number}/index.html').is_file():
                fixture_urls[prefix+f'thoroughbred-story/horse-{number}/']=fixture_page.replace(
                    prefix+'thoroughbred-story/horse-131/',prefix+f'thoroughbred-story/horse-{number}/')
        def local_only(route):
            url=route.request.url
            if url in fixture_urls:
                return route.fulfill(content_type='text/html',body=fixture_urls[url])
            if url.startswith("https://www.googletagmanager.com/"):
                seen.append(url)
                return route.fulfill(content_type='application/javascript',body='/* offline mock */')
            return serve(route)
        sandbox.route('**/*',local_only)
        test=sandbox.new_page()
        test.set_default_timeout(7000)
        url=prefix+'thoroughbred-story/'
        key='mina:consent:thoroughbred_story:v1'
        test.goto(url)
        assert test.evaluate('!window.dataLayer') and not seen
        if test.evaluate('!!navigator.webdriver'):
            assert test.locator('[data-choice="granted"]').is_disabled()
        # Only this disposable, network-disabled context simulates a consenting reader.
        test.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});")
        test.goto(url+'?q=PRIVATE_CANARY')
        test.locator('[data-privacy]').first.click()
        dialog=test.locator('#privacy-dialog')
        assert dialog.is_visible() and dialog.evaluate('el => el.scrollWidth <= el.clientWidth + 1')
        deny=dialog.locator('[data-choice="denied"]')
        allow=dialog.locator('[data-choice="granted"]')
        deny.click()
        assert not seen and test.evaluate('!window.dataLayer')
        allow.click()
        test.wait_for_function("window.dataLayer && window.dataLayer.length === 4")
        allow.click()
        test.wait_for_load_state('load')
        events=test.evaluate('dataLayer.filter(e=>e[0]==="event").map(e=>[e[1],e[2]])')
        assert len(events)==1 and events[0][0]=='page_view'
        event=events[0][1]
        assert event['site_id']=='thoroughbred_story' and event['page_location']==url
        assert event['send_to']=='G-H8FLV1B8H1' and 'PRIVATE_CANARY' not in str(event)
        assert test.evaluate("dataLayer[1][1].send_page_view === false")
        assert test.evaluate("dataLayer[0][2].ad_storage === 'denied'")
        deny.click()
        assert test.evaluate("window['ga-disable-G-H8FLV1B8H1'] === true")
        test.goto(url+'privacy/')
        test.locator('[data-privacy]').first.click()
        test.locator('[data-choice="granted"]').click()
        assert test.evaluate('!window.dataLayer')
        test.goto(url+'horse-131/')
        assert test.evaluate("dataLayer[3][2].content_id === 'horse-131'")
        assert seen == ['https://www.googletagmanager.com/gtm.js?id=GTM-5C8NB8QH'] * 2, seen
        test.evaluate("sessionStorage.setItem('mina:preview','1')")
        test.goto(url+'films/')
        assert test.evaluate('!window.dataLayer')
        test.evaluate("sessionStorage.clear();localStorage.setItem('analytics_consent','denied')")
        test.goto(url)
        assert test.evaluate('!window.dataLayer') and len(seen)==2
        assert test.evaluate('key=>localStorage.getItem(key)',key)=='granted'
        test.evaluate('localStorage.clear();sessionStorage.clear()')
        new_ids={132,202}
        for changed in plan['html']:
            import re
            match=re.fullmatch(r'thoroughbred-story/horse-(\d+)/index\.html',changed)
            if match and 132<=int(match[1])<=202:new_ids.add(int(match[1]))
        for number in sorted(new_ids):
            test.evaluate('localStorage.clear();sessionStorage.clear()')
            count=len(seen)
            test.goto(url+f'horse-{number}/')
            assert test.evaluate('!window.dataLayer') and len(seen)==count
            test.locator('[data-privacy]').first.click()
            with test.expect_response(lambda response: response.url=='https://www.googletagmanager.com/gtm.js?id=GTM-5C8NB8QH'):
                test.locator('[data-choice="granted"]').click()
            test.wait_for_function("window.dataLayer && window.dataLayer.length === 4")
            assert test.evaluate("dataLayer[3][2].content_id")==f'horse-{number}'
            assert len(seen)==count+1, seen
            test.locator('[data-choice="denied"]').click()
            assert test.evaluate("window['ga-disable-G-H8FLV1B8H1'] === true")
        # Even an unexpected canonical route cannot send analytics beyond the approved range.
        test.evaluate("localStorage.setItem('mina:consent:thoroughbred_story:v1','granted')")
        count=len(seen)
        test.goto(url+'horse-203/')
        assert test.evaluate('!window.dataLayer') and len(seen)==count
        print('Thoroughbred Story consent, revocation, exclusions, new routes and single PV OK',width,flush=True)

pages=set(['index.html']+cfg['samples'])
for p in (tree('HEAD') if plan['level']==4 else plan['html']):
    path=Path(p).resolve()
    if path.is_relative_to(root) and path.suffix.lower() in HTML:
        rel=path.relative_to(root)
        if rel.parts[0] not in cfg['exclude'] and not any(k.startswith('.') for k in rel.parts):
            pages.add(rel.as_posix())
with sync_playwright() as pw:
    for engine,width in [(pw.chromium,1366),(pw.webkit,390)]:
        browser=engine.launch()
        ctx=browser.new_context(viewport={'width':width,'height':860},service_workers='block',reduced_motion='reduce')
        ctx.route('**/*',serve)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        for p in sorted(pages):
            url=prefix+quote(p.removesuffix('index.html') if Path(p).name=='index.html' else p)
            response=page.goto(url,wait_until='load',timeout=20000)
            assert response and response.ok,(p,response)
            if p==cfg['control'][0]:controls(page)
            assert page.title().strip() and page.locator('body').count(),p
            if p=='index.html' or p in cfg['samples']:
                assert page.locator('body').inner_text().strip(),p
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2'),('overflow',width,p)
            assert not errors,(p,errors)
        print(engine.name,width,len(pages),'OK',flush=True)
        if 'thoroughbred-story/index.html' in pages:
            check_story_consent(browser,width)
        browser.close()
