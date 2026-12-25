"""Resolve official Kenney download links and build a local audio catalog."""
import urllib.request, urllib.parse, re, html, zipfile, io, pathlib, json, hashlib, concurrent.futures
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
# Pinned CC0 mirror, with each Git blob verified before publication.
mirror=json.loads(pathlib.Path('scripts/audio-mirror.json').read_text())
def recover(entry):
    path,sha=entry
    data=urllib.request.urlopen('https://raw.githubusercontent.com/Mcamento8/open-game-sfx-index/'+mirror['revision']+'/'+urllib.parse.quote(path),timeout=30).read(3_000_001)
    if len(data)>3_000_000 or not data.startswith(b'OggS') or hashlib.sha1(('blob '+str(len(data))+'\0').encode()+data).hexdigest()!=sha: raise ValueError('invalid mirror blob '+path)
    dest=root/path.removeprefix('audio/')
    dest.parent.mkdir(exist_ok=True)
    dest.write_bytes(data)
    return dest.relative_to(root).as_posix()
for pack in ["impact-sounds","interface-sounds","ui-audio","digital-audio"]:
    if manifest.get(pack): continue
    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            manifest[pack]=sorted(pool.map(recover,[e for e in mirror['entries'] if e[0].startswith('audio/'+pack+'/')]))
        print('Recovered',pack,len(manifest[pack]))
    except Exception as e:
        print('::warning::Mirror recovery failed '+pack+': '+str(e))
(root/'manifest.json').write_text(json.dumps(manifest))
(root/'SOURCES.txt').write_text('\n'.join('Kenney — CC0 — https://kenney.nl/assets/'+p for p in manifest))
