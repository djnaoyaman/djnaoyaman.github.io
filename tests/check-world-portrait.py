"""Preserve the exact user-approved wireframe, not a tonal portrait or redraw."""
from pathlib import Path
import hashlib,re,xml.etree.ElementTree as E
R=Path(__file__).resolve().parents[1];ns={'s':'http://www.w3.org/2000/svg'}
b=(R/'assets/world-portrait-approved.svg').read_bytes()
# The sole authorized change to the approved artwork is its MINA signature.
assert b.count(b'>MINA</text>')==1
assert hashlib.sha256(b.replace(b'>MINA</text>',b'>MIYAZAKINAOYA</text>')).hexdigest()=='db91d21cc1014ce306e7964f15c3c30e3a02c09512e0cbc1532b8a2c93821a7a'
a=E.fromstring(b)
h=(R/'index.html').read_text();c=E.fromstring(re.search(r'<svg[^>]*class="world-map world-portrait".*?</svg>',h,re.S)[0])
assert a.get('viewBox')==c.get('viewBox')=='260 -105 600 735'
assert a.get('width')==c.get('width')=='720' and a.get('height')==c.get('height')=='880'
for tag,attrs in [('path',['d','stroke','stroke-width','data-from','data-to']),('rect',['x','y','width','height','fill'])]:
 x=a.findall('.//s:'+tag,ns);y=c.findall('.//s:'+tag,ns)
 assert len(x)==len(y),(tag,len(x),len(y))
 assert [[e.get(k) for k in attrs] for e in x]==[[e.get(k) for k in attrs] for e in y],tag
assert len(c.findall('.//s:path',ns))==90
ag=a.findall('s:g',ns);cg=c.findall('s:g',ns)
for x,y in zip(ag,cg):
 assert all(y.get(k)==v for k,v in x.attrib.items())
 assert y.get('aria-hidden')=='true'
promoted=[('517', '43'), ('681', '187'), ('650', '68'), ('537', '507'), ('425', '-25'), ('688', '269'), ('560', '391'), ('385', '266'), ('418', '67'),('663','-31'),('725','309'),('442','181'),('460','390'),('795','194'),('529','237')]
assert len(ag[1])==35 and len(cg[1])==20
original_support=[x for x in ag[1] if (x.get('cx'),x.get('cy'))not in promoted]
for x,y in zip(original_support,cg[1]):assert x.attrib==y.attrib
assert len({p.get('data-from') for p in c.findall('.//s:path',ns)}|{p.get('data-to') for p in c.findall('.//s:path',ns)})==49
an=a.findall('s:a',ns);cn=c.findall('s:a',ns);assert len(an)==14 and len(cn)==29
for i,(x,y) in enumerate(zip(an,cn)):
 assert x.get('href')==y.get('href') and x.get('aria-label')==y.get('aria-label')
 assert y.get('data-index')==str(i)
 xp=x.find('s:circle',ns);yp=y.find('s:circle[@class="world-point"]',ns)
 assert all(xp.get(k)==yp.get(k) for k in xp.attrib)
 xt=x.find('s:text',ns);yt=y.find('s:text',ns)
 assert xt.text==yt.text==f'{i+1:02d}'
 assert all(xt.get(k)==yt.get(k) for k in xt.attrib)
for text in a.findall('s:text',ns):
 matches=[t for t in c.findall('.//s:text',ns) if t.text==text.text]
 assert len(matches)==1 and all(matches[0].get(k)==v for k,v in text.attrib.items())
extra=cn[14];assert extra.get('href')=='/design-lineage/' and extra.get('data-index')=='14'
ep=extra.find('s:circle[@class="world-point"]',ns);assert (ep.get('cx'),ep.get('cy'),ep.get('r'))==('517','43','4.2')
assert extra.find('s:text',ns).text=='15'
extra=cn[15];assert extra.get('href')=='/buncho-ureshi/' and extra.get('data-index')=='15'
ep=extra.find('s:circle[@class="world-point"]',ns);assert (ep.get('cx'),ep.get('cy'),ep.get('r'))==('681','187','4.2')
assert extra.find('s:text',ns).text=='16'
extra=cn[16];assert extra.get('href')=='/buncho-ureshi/game/' and extra.get('data-index')=='16'
ep=extra.find('s:circle[@class="world-point"]',ns);assert (ep.get('cx'),ep.get('cy'),ep.get('r'))==('650','68','4.2')
assert extra.find('s:text',ns).text=='17'
extra=cn[17];assert extra.get('href')=='/beforeweeat/' and extra.get('data-index')=='17'
ep=extra.find('s:circle[@class="world-point"]',ns);assert (ep.get('cx'),ep.get('cy'),ep.get('r'))==('537','507','4.2')
assert extra.find('s:text',ns).text=='18'
for i,href,x,y in [(18, '/bpc-site/', '425', '-25'), (19, '/konokokinoko/', '688', '269'), (20, 'https://djnaoyaman.github.io/form_tone/', '560', '391'), (21, '/keyboardinuts/', '385', '266'), (22, '/mosimo/', '418', '67'),(23,'/djkiyo/','663','-31'),(24,'https://djnaoyaman.github.io/jomon-yayoi/','725','309'),(25,'https://djnaoyaman.github.io/kpp/','442','181'),(26,'https://djnaoyaman.github.io/kentaro-ballpark/','460','390'),(27,'https://djnaoyaman.github.io/kikizake-university/','795','194'),(28,'https://djnaoyaman.github.io/kominka-techo/','529','237')]:
 extra=cn[i];assert extra.get('href')==href and extra.get('data-index')==str(i)
 ep=extra.find('s:circle[@class="world-point"]',ns);assert (ep.get('cx'),ep.get('cy'),ep.get('r'))==(x,y,'4.2')
 assert extra.find('s:text',ns).text==str(i+1)
assert (cn[24].find('s:text',ns).get('x'),cn[24].find('s:text',ns).get('y'))==('725','298')
assert not c.findall('.//s:image',ns) and not c.findall('.//s:polygon',ns)
assert c.find('s:g[@class="world-edges"]',ns).get('fill')=='none'
print('PASS: approved wireframe digest,49 vertices/90 edges,20 support points,original14 links unchanged plus 15 existing points promoted to15th–29th links/numbers/full accessible labels/MINA signature; geometry preserved; no tonal fills or raster')
