import urllib.request,zipfile,io,pathlib,hashlib
root=pathlib.Path('www/assets/kenney')
packs={'tiny-town':'https://raw.githubusercontent.com/bill2432/kenney-2d-mirror/0bad91b963b136b84068c03b000397c38b8c9390/packs/tiny-town.zip','tiny-dungeon':'https://raw.githubusercontent.com/bill2432/kenney-2d-mirror/0bad91b963b136b84068c03b000397c38b8c9390/packs/tiny-dungeon.zip'}
for name,url in packs.items():
    try:
        data=urllib.request.urlopen(url,timeout=30).read(5_000_001)
        if len(data)>5_000_000: raise ValueError('oversized pack')
        expected={'tiny-town':'a9184702f150bb620c1105069483746a42422b6d','tiny-dungeon':'67061434e6cb049a6d7a86a9206d7cfd923be88a'}[name]
        if hashlib.sha1(('blob '+str(len(data))+'\0').encode()+data).hexdigest()!=expected: raise ValueError('archive hash mismatch')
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
