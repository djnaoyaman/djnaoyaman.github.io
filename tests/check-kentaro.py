"""Check the game and the MINA listing. --live compares public files to this checkout."""
import argparse
import concurrent.futures
import hashlib
import json
import re
import struct
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
MINA = 'https://djnaoyaman.github.io/'
GAME = MINA + 'kentaro-ballpark/'
NAME = '賢太郎のタイピング甲子園'
LOGO = MINA + 'assets/world-logos/kentaro-ballpark.webp'
MISSING = GAME + '__missing-launch-check__/'
MIME = {
    '.html': {'text/html'}, '.txt': {'text/plain'}, '.css': {'text/css'},
    '.js': {'text/javascript', 'application/javascript'},
    '.json': {'application/json'}, '.webmanifest': {'application/manifest+json', 'application/json'},
    '.xml': {'application/xml', 'text/xml'}, '.jpg': {'image/jpeg'}, '.webp': {'image/webp'},
    '.png': {'image/png'}, '.svg': {'image/svg+xml'}, '.ico': {'image/vnd.microsoft.icon', 'image/x-icon'},
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(values, label):
    require(len(values) == 1 and values[0], f'Expected one nonempty {label}, found {values!r}')
    return values[0]


class Page(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.text = {'title': [], 'h1': [], 'script': []}
        self.active = None
        self.tags = []
        self.feed(body.decode('utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if tag in ('title', 'h1') or (tag == 'script' and a.get('type') == 'application/ld+json'):
            self.active = tag
            self.text[tag].append('')

    def handle_data(self, data):
        if self.active:
            self.text[self.active][-1] += data.strip()

    def handle_endtag(self, tag):
        if tag == self.active:
            self.active = None

    def meta(self, name):
        return one([a.get('content') for tag, a in self.tags if tag == 'meta'
                    and name in (a.get('property'), a.get('name'))], name)

    def links(self, rel):
        return [a['href'] for tag, a in self.tags if tag == 'link' and a.get('rel') == rel]

    def schemas(self):
        for block in self.text['script']:
            data = json.loads(block)
            yield from (data if isinstance(data, list) else data.get('@graph', [data]))


def jpeg_size(image):
    require(image[:2] == b'\xff\xd8', 'Invalid JPEG header')
    pos = 2
    while image[pos] == 255:
        marker = image[pos + 1]
        if marker in (192, 193, 194):
            height, width = struct.unpack_from('>HH', image, pos + 5)
            return width, height
        pos += 2 + struct.unpack_from('>H', image, pos + 2)[0]
    raise ValueError('No JPEG dimensions found')


def sources():
    files = {}

    def add(url):
        path = urlsplit(url).path
        require(url.startswith(MINA) and '..' not in path.split('/'), url)
        local = ROOT / ('404.html' if url == MISSING else path.strip('/'))
        if url != MISSING and path.endswith('/'):
            local /= 'index.html'
        if url not in files:
            files[url] = local.read_bytes()
        return files[url]

    page = Page(add(GAME))
    title = one(page.text['title'], 'title')
    require(NAME in title and NAME in one(page.text['h1'], 'H1'), 'Wrong game title or H1')
    require(one(page.links('canonical'), 'canonical') == page.meta('og:url') == GAME, 'Noncanonical game')
    for link, target in (('public-url', GAME), ('mina-link', MINA)):
        require(one([a.get('href') for t, a in page.tags if t == 'a' and a.get('id') == link], link) == target,
                f'Wrong URL for {link}')
    require('noindex' not in page.meta('robots').lower(), 'Game is not indexable')
    page.meta('description')
    page.meta('og:type')
    require(page.meta('twitter:card') == 'summary_large_image', 'Incorrect X card type')
    for prefix in ['og:', 'twitter:']:
        require(NAME in page.meta(prefix + 'title'), 'Missing game title in share metadata')
        page.meta(prefix + 'description')
        require(page.meta(prefix + 'image') == GAME + 'og.jpg', 'Incorrect share image')
        page.meta(prefix + 'image:alt')
    require(page.meta('og:image:type') == 'image/jpeg', 'Wrong Open Graph image MIME type')
    require((page.meta('og:image:width'), page.meta('og:image:height')) == ('1200', '630'), 'OG dimensions')
    require(jpeg_size(add(GAME + 'og.jpg')) == (1200, 630), 'Actual share image dimensions')
    game = one([obj for obj in page.schemas() if 'VideoGame' in obj.get('@type', [])], 'VideoGame')
    require(NAME in game['name'] and game['url'] == GAME and GAME + 'og.jpg' in json.dumps(game['image']),
            'VideoGame data must match the public game')
    for rel in ('icon', 'apple-touch-icon', 'mask-icon'):
        require(page.links(rel), f'Missing {rel}')
    for tag, attrs in page.tags:
        src = attrs.get('src') or (attrs.get('href') if tag == 'link' else None)
        if src and not src.startswith('data:'):
            add(urljoin(GAME, src))
    manifest = urljoin(GAME, one(page.links('manifest'), 'manifest'))
    info = json.loads(add(manifest))
    require(urljoin(manifest, info['start_url']) == GAME, 'Wrong manifest start URL')
    sizes = set()
    for icon in info['icons']:
        data = add(urljoin(manifest, icon['src']))
        if icon['type'] == 'image/png':
            require(data.startswith(b'\x89PNG\r\n\x1a\n'), icon['src'])
            size = '%dx%d' % struct.unpack_from('>II', data, 16)
            require(size == icon['sizes'], f'Incorrect icon size for {icon["src"]}')
            sizes.add((size, icon.get('purpose', 'any')))
    require({('192x192', 'any'), ('512x512', 'any'), ('512x512', 'maskable')} <= sizes, 'Missing icon size')
    for f in sorted((ROOT / 'kentaro-ballpark').iterdir()):
        if f.is_file() and f.suffix in MIME and f.name != 'index.html':
            add(GAME + f.name)
    sitemap = ET.fromstring(add(GAME + 'sitemap.xml'))
    require([x.text for x in sitemap.findall('{*}url/{*}loc')] == [GAME], 'Unexpected sitemap URLs')
    robots = add(MINA + 'robots.txt').decode()
    require(robots.splitlines().count('Sitemap: ' + GAME + 'sitemap.xml') == 1, 'Missing or duplicate sitemap')
    for path in re.findall(r'^Disallow:\s*(/\S*)', robots, re.M | re.I):
        require(not urlsplit(GAME).path.startswith(path), f'Blocked in robots.txt by {path}')
    for base in (GAME, MINA):
        for name in ('llms.txt', 'llms-full.txt'):
            require(GAME in add(base + name).decode(), f'Missing game in {base}{name}')
    home = Page(add(MINA))
    listing = one([item for obj in home.schemas() for item in obj.get('mainEntity', {}).get('itemListElement', [])
                   if item.get('item', {}).get('url') == GAME], 'MINA game entry')
    require(listing['position'] == 27 and listing['item']['name'] == NAME, 'MINA entry #27')
    require(sum(t == 'a' and a.get('href') == GAME for t, a in home.tags) >= 5, 'MINA links')
    require(any(t == 'img' and urljoin(MINA, a.get('src')) == LOGO for t, a in home.tags), 'MINA card')
    add(LOGO)
    missing = Page(add(MISSING))
    require('noindex' in missing.meta('robots') and missing.links('icon') and
            any(t == 'a' and a.get('href') in ('/', MINA) for t, a in missing.tags), '404 recovery')
    print(f'PASS · MINA #27 · {title} · 1 canonical URL, 0 duplicates · 1200×630 JPEG · {len(files)} URLs', flush=True)
    return files


def check_http(url, expected):
    status = 404 if url == MISSING else 200
    suffix = '.html' if urlsplit(url).path.endswith('/') else Path(urlsplit(url).path).suffix
    request = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'MINA-Pages-QA/1.0'})
    try:
        response = urllib.request.urlopen(request, timeout=15)
    except urllib.error.HTTPError as error:
        if error.code != status:
            raise
        response = error
    with response:
        require(response.status == status and response.url == url, f'{response.status} {response.url}')
        mime = response.headers.get_content_type()
        require(mime in MIME[suffix], f'Unexpected MIME {mime}')
        if url == GAME:
            require('noindex' not in response.headers.get('X-Robots-Tag', '').lower(), 'X-Robots-Tag')
        body = response.read()
        require(body == expected, f'Public bytes differ ({len(body)} vs {len(expected)})')
        return f'{status} {mime} {url} sha256={hashlib.sha256(body).hexdigest()[:16]}'


def live(files):
    deadline = time.monotonic() + 300
    pending = {GAME, MINA}
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for batch in (pending, set(files) - pending):
            while batch:
                jobs = {pool.submit(check_http, url, files[url]): url for url in batch}
                errors = []
                for job in concurrent.futures.as_completed(jobs):
                    url = jobs[job]
                    try:
                        print(job.result(), flush=True)
                        batch.remove(url)
                    except Exception as error:
                        errors.append(f'{url} — {error}')
                if errors:
                    require(time.monotonic() < deadline, '\n'.join(errors))
                    print(f'Waiting for Pages ({len(errors)} pending) — {errors[0]}', flush=True)
                    time.sleep(10)
    print(f'PASS · {len(files)-1} HTTP 200 · 1 HTTP 404 · all responses match checkout')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true', help='Also verify anonymous public HTTP responses.')
    args = parser.parse_args()
    files = sources()
    if args.live:
        live(files)
