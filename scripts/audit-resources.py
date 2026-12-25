import pathlib,json,hashlib,os
root=pathlib.Path('www/assets')
packs={}
for name in ['tiny-town','tiny-dungeon','rpg-audio','impact-sounds','interface-sounds','ui-audio','digital-audio']:
    graphic=name.startswith('tiny-')
    folder=root/('kenney' if graphic else 'audio')/name
    allowed={'.png'} if graphic else {'.ogg','.wav','.mp3'}
    files=[p for p in folder.rglob('*') if p.is_file() and p.suffix.lower() in allowed and p.stat().st_size>0]
    packs[name]={'status':'available' if files else 'missing','license':'CC0','source':'https://kenney.nl/assets/'+name,'files':[{'path':p.relative_to(root).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(files)]}
report={'packs':packs,'complete':all(p['status']=='available' for p in packs.values())}
(root/'resource-report.json').write_text(json.dumps(report,indent=2))
summary=['## External resource audit','| Pack | Status | Files |','|---|---|---:|']
for n,p in packs.items(): summary.append('| '+n+' | '+p['status']+' | '+str(len(p['files']))+' |')
summary.append('External resource gate: '+('PASS' if report['complete'] else 'BLOCKED (beta fallback only)'))
print('\n'.join(summary))
if os.getenv('GITHUB_STEP_SUMMARY'):
    with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f: f.write('\n'.join(summary)+'\n')
if os.getenv('MINIS_RELEASE')=='1' and not report['complete']: raise SystemExit(1)
