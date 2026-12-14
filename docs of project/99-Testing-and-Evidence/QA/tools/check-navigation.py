"""Check current handbook links, gallery synchronization and feature status coverage."""
from pathlib import Path
from urllib.parse import unquote
import re,subprocess,sys
root=Path(__file__).resolve().parents[3]
errors=[]; links=0
for p in root.rglob('*.md'):
    text=re.sub(r'```[\s\S]*?```','',p.read_text())
    for target in re.findall(r'(?<!!)\[[^\]]*\]\(([^\n]+?)\)',text):
        if target.startswith(('https:','http:','mailto:','tel:')):continue
        target=unquote(target.strip('<>').split('#')[0])
        if target and not (p.parent/target).exists():errors.append(f'{p.relative_to(root)}: {target}')
        links+=1
features=sorted((root/'03-Feature-Guides').glob('[0-9][0-9]-*.md'))
indexes=[(root/'01-Project-Overview'/s/'README.md').read_text() for s in ['Implemented','In-Progress']]
visual=(root/'05-Diagrams/feature-visual-map.md').read_text()
for p in features:
    if sum(t.count(p.name) for t in indexes)!=1:errors.append(f'Status index coverage: {p.name}')
    if p.name not in visual:errors.append(f'Visual map coverage: {p.name}')
gallery=root/'05-Diagrams/gallery.html'; before=gallery.read_bytes()
subprocess.run([sys.executable,str(root/'99-Testing-and-Evidence/QA/tools/build-visual-gallery.py')],check=True)
if before!=gallery.read_bytes():errors.append('Gallery was stale; regenerated it')
if len(features)!=20:errors.append('Expected 20 feature guides')
if len(re.findall(r'<section id="D\d+">',gallery.read_text()))!=17:errors.append('Expected 17 gallery entries')
print(f'{links} local links; {len(features)} features indexed; 17 gallery entries checked')
for error in errors:print(error)
print('FAIL' if errors else 'PASS');sys.exit(bool(errors))
