"""Validate generated Markdown, traceability IDs and the task's Git scope."""
from pathlib import Path
from urllib.parse import unquote
import re,json,subprocess
R=Path(__file__).resolve().parents[3]; repo=R.parent
errors=[]; links=0; source_links=0; anchors_checked=0
files=sorted(R.rglob('*.md'))
def anchors(p):
 found=set();counts={}
 text=re.sub(r'```[\s\S]*?```','',p.read_text())
 for h in re.findall(r'^#{1,6}\s+(.+?)\s*#*$',text,re.M):
  slug=re.sub(r'[^\w\- ]','',re.sub(r'<[^>]+>','',h).lower()).replace(' ','-')
  n=counts.get(slug,0);counts[slug]=n+1
  found.add(slug+(f'-{n}' if n else ''))
 found.update(re.findall(r'<a\s+(?:id|name)=["\']([^"\']+)',text))
 return found
for p in files:
 text=re.sub(r'```[\s\S]*?```','',p.read_text())
 for target in re.findall(r'(?<!!)\[[^\]]*\]\(([^\n]+?)\)',text):
  if target.startswith(('http:','https:','mailto:','tel:')):continue
  target=target.strip('<>'); path,_,anchor=target.partition('#');dest=(p.parent/unquote(path)).resolve() if path else p
  links+=1
  if not dest.exists():errors.append(f'{p.relative_to(R)}: missing {target}');continue
  if not dest.is_relative_to(R):source_links+=1
  if anchor and dest.suffix=='.md':
   anchors_checked+=1
   if unquote(anchor) not in anchors(dest):errors.append(f'{p.relative_to(R)}: missing anchor {target}')
M=json.loads((R/'99-Testing-and-Evidence/QA/evidence/documentation-model.json').read_text())
for f in M['features']:
 p=R/'03-Feature-Guides'/f['file'];t=p.read_text()
 for h in ['Summary, purpose and importance','Functional requirements','Preconditions and postconditions','Step-by-step workflow','Business logic','Input validation rules','Authorization checks','Error handling','Database and storage operations','Implementation references','Relevant diagrams','Test cases and verification status','Known limitations']:
  if f'## {h}' not in t:errors.append(f'{f["id"]}: missing {h}')
 for key in ['requirementId','validationId','manual']:
  if not f.get(key):errors.append(f'{f["id"]}: missing {key}')
 for s in f['sources']+f['tests']:
  if not (repo/s).is_file():errors.append(f'{f["id"]}: missing source {s}')
 for c in [c for c in M['cases'] if c['source'] in f['tests']]:
  if c['id'] not in t:errors.append(f'{f["id"]}: case {c["id"]} omitted')
for d in M['diagrams']:
 p=R/'05-Diagrams'/f"{d['slug']}.md";t=p.read_text()
 for letter in 'ABCDEFGHI':
  if not re.search(r'^## '+letter+r'\. ',t,re.M):errors.append(f'{d["slug"]}: missing explanation {letter}')
 if t.count('```mermaid')!=1:errors.append(f'{d["slug"]}: needs exactly one diagram')
for key,expected in [('features',20),('diagrams',17),('cases',123)]:
 if len(M[key])!=expected:errors.append(f'{key}: expected {expected}')
for f in M['features']:
 for file,key in [('90-Developer-Reference/Requirements/software-requirements-specification.md','requirementId'),('04-Validation-and-Security/input-validation-catalog.md','validationId'),('99-Testing-and-Evidence/QA/integration-and-manual-test-plan.md','manual')]:
  if '\n## '+f[key]+'\n' not in (R/file).read_text():errors.append(f'missing target heading {f[key]}')
 if f['requirementId'] not in (R/'90-Developer-Reference/Requirements/requirements-traceability-matrix.md').read_text():errors.append(f'missing RTM {f["id"]}')
for c in M['cases']:
 if '\n## '+c['id']+'\n' not in (R/'99-Testing-and-Evidence/QA/test-case-catalog-and-results.md').read_text():errors.append(f'missing case {c["id"]}')
 if c['name'] not in (R/'99-Testing-and-Evidence/Planning-Archive/evidence'/c['log']).read_text():errors.append(f'test name absent from raw log: {c["id"]}')
tracked=subprocess.check_output(['git','diff','--name-only','HEAD'],cwd=repo,text=True).splitlines()
untracked=subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=repo,text=True).splitlines()
outside=[p for p in tracked+untracked if not p.startswith('docs of project/')]
if outside:errors.append(f'Changes outside task scope: {outside}')
branch=subprocess.check_output(['git','branch','--show-current'],cwd=repo,text=True).strip()
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip()
if branch!='dev':errors.append(f'Unexpected branch {branch}')
if head!='6fcffe6085d65be37264d572ea2608a310d0faae':errors.append('Source snapshot changed; revalidate evidence')
report={'status':'FAIL' if errors else 'PASS','markdownFiles':len(files),'relativeLinks':links,'sourceLinks':source_links,'markdownAnchors':anchors_checked,'features':len(M['features']),'diagrams':len(M['diagrams']),'existingCases':len(M['cases']),'testResults':{s:sum(c['status']==s for c in M['cases']) for s in ['PASS','FAIL','NOT RUN','BLOCKED']},'branch':branch,'sourceCommit':head,'trackedChanges':tracked,'outsideScopeChanges':outside,'errors':errors}
(R/'99-Testing-and-Evidence/QA/evidence/documentation-check.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2));raise SystemExit(bool(errors))
