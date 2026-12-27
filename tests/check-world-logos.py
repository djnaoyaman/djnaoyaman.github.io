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
assert len(p.logos)==29
assert s.count('class="maison project"')==29
assert '/assets/maisons/' not in s
assert sum(t=='img' for t,a in p.logos)==29
assert 'world-wordmark--minutes' not in s
minute=next(a for t,a in p.logos if 'logo-1minutes' in a.get('class','').split())
assert minute['alt']=='1minutes — ONE MINUTE FOREVER' and minute['src'].startswith('/assets/world-logos/1minutes.svg?')
records=json.loads((R/'docs/world-logos.json').read_text())['logos'];assert len(records)==29
jomon=next(a for a in records if a['slug']=='jomon-yayoi')
assert jomon['file']=='assets/world-logos/jomon-yayoi.svg'
assert jomon['asset_url']=='https://djnaoyaman.github.io/jomon-yayoi/assets/icons/mina-dogu.svg'
assert jomon['sha256']=='ce9835a372c0959ae4c6f4a385e2525cc1ef053eba6d01a3806187fbb18c9fde'
kpp=next(a for a in records if a['slug']=='kpp')
assert kpp['asset_url']=='https://djnaoyaman.github.io/kpp/assets/kpp-01.png'
assert kpp['sha256']=='07df112b0b27c9f86e4687cf9e4e7b6124943c7d8bf93d831c1bf83708d8e83c'
assert p.logos[25][1]['src']=='/'+kpp['file']
ballpark=next(a for a in records if a['slug']=='kentaro-ballpark')
assert ballpark['asset_url']=='https://djnaoyaman.github.io/kentaro-ballpark/title.png'
assert ballpark['file']=='assets/world-logos/kentaro-ballpark.webp'
assert p.logos[26][1]['src']=='/'+ballpark['file']
assert (ballpark['width'],ballpark['height'])==(540,240)
assert (kpp['width'],kpp['height'])==(454,259)
kiki=records[27]
assert kiki['slug']=='kikizake-university' and kiki['asset_url']=='https://djnaoyaman.github.io/kikizake-university/wordmark-a.svg'
assert p.logos[27][1]['src']=='/'+kiki['file'] and kiki['sha256']=='233821edbe94bea240cf56d24d85f5dfd1940798f7c07631d05bcd6dd40f91a9'
techo=records[28]
assert techo['slug']=='kominka-techo' and techo['asset_url']=='https://djnaoyaman.github.io/kominka-techo/logo/Kominka-15.svg'
assert p.logos[28][1]['src']=='/'+techo['file'] and techo['sha256']=='40884709b82a75386cd4156a77a4e055c160562fc93448d7aff20d29aa8870f4'
assert (techo['width'],techo['height'])==(1000,400)
for a in records:
 if a.get('file'):
  f=R/a['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==a['sha256'],a['slug']
  if f.suffix=='.svg':
   ET.parse(f);v=f.read_text();assert '<script' not in v and '<image' not in v
 assert a['source_url'].startswith('https://') and a['method']
print('PASS:29 existing source WORLD logos,local file hashes,unchanged links checked by main suite')
