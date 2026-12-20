"""WORLD list preserves existing source logos."""
from pathlib import Path
from html.parser import HTMLParser
import json,hashlib,xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[1]
class Logos(HTMLParser):
 def __init__(self):super().__init__();self.logos=[]
 def handle_starttag(self,t,a):
  a=dict(a)
  if 'world-logo' in a.get('class','').split():self.logos.append((t,a))
p=Logos();s=(R/'index.html').read_text();p.feed(s)
assert len(p.logos)==26
assert s.count('class="maison project"')==26
assert '/assets/maisons/' not in s
assert sum(t=='img' for t,a in p.logos)==26
assert 'world-wordmark--minutes' not in s
minute=next(a for t,a in p.logos if 'logo-1minutes' in a.get('class','').split())
assert minute['alt']=='1minutes — ONE MINUTE FOREVER' and minute['src'].startswith('/assets/world-logos/1minutes.svg?')
records=json.loads((R/'docs/world-logos.json').read_text())['logos'];assert len(records)==26
jomon=next(a for a in records if a['slug']=='jomon-yayoi')
assert jomon['file']=='assets/world-logos/jomon-yayoi.svg'
assert jomon['asset_url']=='https://djnaoyaman.github.io/jomon-yayoi/assets/icons/mina-dogu.svg'
assert jomon['sha256']=='ce9835a372c0959ae4c6f4a385e2525cc1ef053eba6d01a3806187fbb18c9fde'
kpp=next(a for a in records if a['slug']=='kpp')
assert kpp['asset_url']=='https://djnaoyaman.github.io/kpp/assets/kpp-01.png'
assert kpp['sha256']=='07df112b0b27c9f86e4687cf9e4e7b6124943c7d8bf93d831c1bf83708d8e83c'
assert p.logos[-1][1]['src']=='/'+kpp['file']
assert (kpp['width'],kpp['height'])==(454,259)
for a in records:
 if a.get('file'):
  f=R/a['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==a['sha256'],a['slug']
  if f.suffix=='.svg':
   ET.parse(f);v=f.read_text();assert '<script' not in v and '<image' not in v
 assert a['source_url'].startswith('https://') and a['method']
print('PASS:26 existing source WORLD logos,local file hashes,unchanged links checked by main suite')
