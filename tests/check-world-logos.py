"""WORLD list preserves source logos and the explicitly approved, uncropped cover."""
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
assert len(p.logos)==25
assert s.count('class="maison project"')==25
assert '/assets/maisons/' not in s
assert sum(t=='img' for t,a in p.logos)==25
assert 'world-wordmark--minutes' not in s
minute=next(a for t,a in p.logos if 'logo-1minutes' in a.get('class','').split())
assert minute['alt']=='1minutes — ONE MINUTE FOREVER' and minute['src'].startswith('/assets/world-logos/1minutes.svg?')
records=json.loads((R/'docs/world-logos.json').read_text())['logos'];assert len(records)==25
jomon=next(a for a in records if a['slug']=='jomon-yayoi')
assert jomon['file']=='assets/world-logos/jomon-yayoi.png'
assert jomon['asset_url']=='https://djnaoyaman.github.io/jomon-yayoi/assets/social/home-cover-02.png'
assert jomon['sha256']=='3ec701322f8d55762a3394ea6a08d9ac11c9a596d265522774f8d14f26bf3d1f'
for a in records:
 if a.get('file'):
  f=R/a['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==a['sha256'],a['slug']
  if f.suffix=='.svg':
   ET.parse(f);v=f.read_text();assert '<script' not in v and '<image' not in v
 assert a['source_url'].startswith('https://') and a['method']
print('PASS:25 source-grounded WORLD images,24 retained logos plus approved cover02,local file hashes,unchanged links checked by main suite')
