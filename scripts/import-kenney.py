import urllib.request,zipfile,io,pathlib
root=pathlib.Path('www/assets/kenney')
packs={'tiny-town':'https://kenney.nl/media/pages/assets/tiny-town/a415fbeb49-1735736916/kenney_tiny-town.zip','tiny-dungeon':'https://kenney.nl/media/pages/assets/tiny-dungeon/f8422efb44-1674742415/kenney_tiny-dungeon.zip'}
for name,url in packs.items():
    try:
        data=urllib.request.urlopen(url,timeout=30).read(5_000_001)
        if len(data)>5_000_000: raise ValueError('oversized pack')
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            for f in z.infolist():
                if f.is_dir() or f.file_size>2_000_000: continue
                if not f.filename.lower().endswith(('.png','.txt','.tmx','.tsx')): continue
                dest=root/name/f.filename
                if not dest.resolve().is_relative_to((root/name).resolve()): raise ValueError('unsafe path')
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_bytes(z.read(f))
        print('Imported',name)
    except Exception as e:
        print('Asset import unavailable; original art fallback:',name,e)
