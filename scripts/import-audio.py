"""Resolve official Kenney download links and build a local audio catalog."""
import urllib.request, urllib.parse, re, html, zipfile, io, pathlib, json
root=pathlib.Path('www/assets/audio')
root.mkdir(parents=True,exist_ok=True)
manifest={}
for pack in ['rpg-audio','impact-sounds','interface-sounds','ui-audio','digital-audio']:
    page='https://kenney.nl/assets/'+pack
    try:
        req=urllib.request.Request(page,headers={'User-Agent':'MiniS asset build/1.0'})
        markup=urllib.request.urlopen(req,timeout=25).read(2_000_000).decode()
        links=[urllib.parse.urljoin(page,html.unescape(x)) for x in re.findall(r'href=["\']([^"\']+\.zip(?:\?[^"\']*)?)["\']',markup,re.I)]
        links=[x for x in links if urllib.parse.urlparse(x).hostname in ('kenney.nl','www.kenney.nl')]
        if not links and pack=='rpg-audio': links=['https://opengameart.org/sites/default/files/RPGsounds_Kenney.zip']
        if not links: raise ValueError('No official ZIP link')
        data=urllib.request.urlopen(links[0],timeout=60).read(40_000_001)
        if len(data)>40_000_000: raise ValueError('Archive too large')
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            files=[]
            for f in z.infolist():
                if f.is_dir() or f.file_size>3_000_000: continue
                name=pathlib.PurePosixPath(f.filename).name
                if not re.fullmatch(r'[\w .()-]+\.(ogg|wav|mp3|txt)',name,re.I): continue
                dest=root/pack/name
                dest.parent.mkdir(exist_ok=True)
                dest.write_bytes(z.read(f))
                if dest.suffix.lower() in ('.ogg','.wav','.mp3'): files.append(pack+'/'+name)
            manifest[pack]=sorted(set(files))
        print(pack,len(manifest[pack]))
    except Exception as e:
        print('::warning::'+pack+' unavailable: '+str(e))
(root/'manifest.json').write_text(json.dumps(manifest))
(root/'SOURCES.txt').write_text('\n'.join('Kenney — CC0 — https://kenney.nl/assets/'+p for p in manifest))
