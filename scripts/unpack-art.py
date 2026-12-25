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
for name,b in assets.items():
    path=Path(name)
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(b)
print('Validated and extracted 380 creatures for GitHub Pages.')
