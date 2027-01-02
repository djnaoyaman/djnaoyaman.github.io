"""Enforce the existing measurement policy and inspect changed documents and media."""
import json, os, re, sys
from pathlib import Path
from risk import Page, read, tree, TRACK, RASTER, HTML
config=json.loads(Path(__file__).with_name('publication.json').read_text())
plan=json.loads((Path(os.environ['RUNNER_TEMP'])/'mina-risk.json').read_text())
level=plan['level']
assert str(level)==sys.argv[1] and level in (1,2,3,4) and not plan['errors']
root=Path(config['public_root'])
base=plan['base']
old=tree(base)
all_paths=tree('HEAD')
def files(paths):
    return {Path(p).relative_to(root).as_posix() for p in paths if Path(p).is_relative_to(root)}
paths=files(all_paths)
previous=files(old)
loader=root/config['loader']
raw=loader.read_bytes()
for script in ('mina-analytics.js','mina-measure.js','analytics.js'):
    assert read(base,script)==read('HEAD',script), 'Separate measurement approval required'
assert all(x in raw for x in [b'G-H8FLV1B8H1',b'GTM-5C8NB8QH',b'consent'])

# One approved opt-in rollout. Pin both Git subtrees so the exception cannot
# apply to a different edit, a second rollout or another project's loader.
story_js = 'thoroughbred-story/analytics.js'
story_tag = '<script defer src="/thoroughbred-story/analytics.js"></script>'
story_initial = ('100644','108821db66deee97c687ca173ce56eefb3f04065')
story_expanded = ('100644','4642a881a5bd60cd59fd5a4a0784605c17f97797')
story_install = story_js not in old
story_extend = old.get(story_js) == story_initial and all_paths.get(story_js) == story_expanded
if story_extend:
    # Separately approved route-only extension. No other payload may share this transition.
    assert set(plan['reasons']) == {story_js,'.github/mina/check.py','.github/mina/browser.py'}, 'Isolate the approved Story route extension'
    prior_loader = read(base,story_js).decode()
    before_routes = '1[0-2][0-9]|13[01]'
    after_routes = '1[0-9][0-9]|20[0-2]'
    assert prior_loader.count(before_routes) == 1
    assert read('HEAD',story_js).decode() == prior_loader.replace(before_routes,after_routes)
elif story_install:
    assert all_paths.get(story_js) == story_initial, 'Review the Story consent gate separately'
else:
    assert old.get(story_js) in (story_initial,story_expanded) and all_paths.get(story_js) == old.get(story_js), 'Review changes to the Story consent gate separately'
if story_install:
    from risk import git
    assert git('rev-parse',base+':thoroughbred-story').decode().strip() == '5cccb17bb539067ccb95cdf66a9dedeba5545afe'
    assert git('rev-parse','HEAD:thoroughbred-story').decode().strip() == 'ab8ca71877ae363285501a345f32f16496b8dce0'

def expected_measurement(path, old_text):
    if path == story_js and story_extend:
        return read('HEAD',story_js).decode()
    if not old_text and all_paths.get(story_js) == story_expanded and re.fullmatch(r'thoroughbred-story/horse-(?:13[2-9]|1[4-9][0-9]|20[0-2])/index\.html',path):
        # The already-approved, immutable existing horse page defines the exact measurement contract.
        return read(base,'thoroughbred-story/horse-131/index.html').decode('utf-8-sig')
    if not story_install or not path.startswith('thoroughbred-story/'):
        return old_text
    if path == story_js:
        # The complete loader blob is checked above, including consent and exclusions.
        return read('HEAD',story_js).decode()
    if not path.endswith('/index.html'):
        return old_text
    portal = '<script defer src="/mina-analytics.js"></script>'
    assert old_text.count(portal) == 1, path
    return (old_text.replace(portal,portal+story_tag)
            .replace("script-src 'self';","script-src 'self' https://www.googletagmanager.com;")
            .replace("img-src 'self' data:; connect-src 'self';",
                     "img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; "
                     "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com;"))

def urls(css):
    return [url.strip() for _,url in re.findall(r"""url\(\s*(['"]?)(.*?)\1\s*\)""",css,re.I) if url.strip() and not url.startswith(('data:','#'))]
def broken(css,p,paths):
    a=Page(''); a.refs=urls(css)
    return a.missing(p,config['site_url'],paths)
for p in plan['reasons']:
    path=Path(p)
    if p not in all_paths or not path.is_relative_to(root) or any(x.startswith('.') for x in path.parts):continue
    ext=path.suffix.lower()
    if ext not in HTML|{'.js','.mjs','.css','.svg'}:continue
    new=path.read_text(encoding='utf-8-sig')
    prior=read(base,p).decode('utf-8-sig') if p in old else ''
    expected=expected_measurement(p,prior)
    if ext in HTML:
        a,b=Page(new),Page(expected)
        if p.startswith('thoroughbred-story/') and p.endswith('/index.html') and (prior or not a.private()):
            assert new.count(story_tag)==1 and 'data-mina-consent' in new, p
        assert not (a.fragments-a.targets)-((b.fragments-b.targets) if prior else set()), ('missing anchor',p)
        if 'data-mina-consent' in prior:assert 'data-mina-consent' in new, p
        if prior:assert a.tracking==b.tracking and a.private()==b.private() and a.canon==b.canon, p
        if not prior and expected:
            # Additional public horse pages inherit identical CSP and measurement script tags.
            assert a.controls==b.controls and a.tracking==b.tracking and not a.private(), ('new horse measurement contract',p)
            assert a.canon==[config['site_url']+p.removesuffix('index.html')], ('new horse canonical',p)
            for token in ('id="privacy-dialog"','data-mina-consent','data-choice="granted"','data-choice="denied"','data-consent-state'):
                assert new.count(token)==1, ('new horse consent panel',p,token)
        if not prior and not a.private():assert Path(config['loader']).name in new, p
    if ext in HTML|{'.js','.mjs'}:
        assert TRACK.findall(new)==TRACK.findall(expected), ('unexpected measurement change',p)
    if ext in HTML|{'.css','.svg'}:
        rel=path.relative_to(root).as_posix()
        assert not broken(new,rel,paths)-broken(prior,rel,previous), ('missing CSS resource',p)
if level>=2:
    for p in plan['html']:
        assert (Path(p).stat().st_size and Page(Path(p).read_text()).shape),p
    for p in plan['images']:
        from PIL import Image
        with Image.open(p) as im: im.verify()
        with Image.open(p) as im: im.load()
print('Policy and targeted checks passed',level,len(plan['html']),len(plan['images']))




from html.parser import HTMLParser
class Directory(HTMLParser):
    def __init__(self,ref):
        super().__init__()
        self.urls=[]
        self.feed(read(ref,'index.html').decode())
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='a' and 'world-node' in a.get('class','').split():
            self.urls.append(a['href'])
prior,current=Directory(base).urls, Directory('HEAD').urls
assert len(prior)>=29 and len(current)==len(set(current)) and set(prior)<=set(current), 'Portfolio entry lost'
assert not old.keys()-all_paths.keys(), 'Published file or source removed'
assert not any(p.startswith('tobigoro/') for p in plan['reasons']), 'Legacy mirror must remain inert'
print('Verified portfolio destinations:',len(current))
