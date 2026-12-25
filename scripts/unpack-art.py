from pathlib import Path
import zipfile, json, re
root=Path('www/assets/creature_catalog')
packs=[Path('adivina-art-1.zip'),Path('adivina-art-2.zip')]
if not all(p.exists() for p in packs):
    print('Artwork packs not both present; retaining fallback.')
    raise SystemExit(0)
assets={}
for p in packs:
    with zipfile.ZipFile(p) as z:
        for f in z.infolist():
            if not re.fullmatch(r'www/assets/creature_catalog/(monsters\.json|creatures/[\w-]+\.webp)',f.filename) or f.file_size>2_000_000 or f.filename in assets:
                raise ValueError('Invalid or duplicate archive entry: '+f.filename)
            assets[f.filename]=z.read(f)
manifest=json.loads(assets[str(root/'monsters.json')])
assert len(manifest)==380 and len({m['id'] for m in manifest})==380
assert len(assets)==381
for m in manifest:
    assert re.fullmatch(r'creatures/[\w-]+\.webp',m['image'])
    assert m['lookDir'] in ('left','right','front')
    b=assets[str(root/m['image'])]
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
# Exclude outline-only and opaque-background sheets.
approved={'01-bestiary','02-bestiary','04-bestiary','06-bestiary','11-bestiary','12-bestiary'}
manifest=[m for m in manifest if m['sheetId'] in approved]
assert len(manifest)==120
from sprite_cleanup import clean_sprite
review=json.loads(Path('scripts/creature-directions.json').read_text())
assert set(review)=={m['id'] for m in manifest}
for m in manifest:
    direction=review[m['id']]
    m['lookDir']=direction
    m['facingSign']={'left':-1,'right':1,'front':0}[direction]
    m['orientationReview']='manual-contact-sheet'
    path=str(root/m['image'])
    assets[path],removed,size=clean_sprite(assets[path])
    m['cleanedPixels']=removed
    m['spriteSize']=list(size)
print('Removed',sum(m['cleanedPixels'] for m in manifest),'detached edge/speck pixels from curated sprites')
manifest_path=str(root/'monsters.json')
assets={manifest_path:json.dumps(manifest).encode(),**{str(root/m['image']):assets[str(root/m['image'])] for m in manifest}}
for name,b in assets.items():
    path=Path(name)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(b)
print('Validated and extracted 120 approved creatures for GitHub Pages.')
