"""Build the diagram gallery from authoritative Mermaid Markdown chapters."""
from pathlib import Path
import html,json,re
root=Path(__file__).resolve().parents[3]
folder=root/'05-Diagrams'
entries=[]
for p in sorted(folder.glob('D[0-9][0-9]-*.md')):
    blocks=re.findall(r'```mermaid\s*\n([\s\S]*?)```',p.read_text())
    if len(blocks)!=1: raise ValueError(f'Expected one Mermaid block: {p}')
    entries.append({'id':p.stem[:3],'title':p.read_text().splitlines()[0].removeprefix('# '),'file':p.name,'code':blocks[0]})
nav=''.join(f'<li><a href="#{e["id"]}">{html.escape(e["title"])}</a></li>' for e in entries)
cards=''.join(f'<section id="{e["id"]}"><h2>{html.escape(e["title"])}</h2><p><a href="{e["file"]}">Source and explanation</a></p><div class="visual" aria-label="{html.escape(e["title"],quote=True)}"></div><button disabled>Download SVG</button><details><summary>Editable Mermaid source</summary><pre>{html.escape(e["code"])}</pre></details></section>' for e in entries)
data=json.dumps(entries).replace('<','\\u003c')
page='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DweepOne diagram gallery</title>
<style>
body{font:16px/1.6 system-ui,sans-serif;color:#172b3a;background:#f4f7fa;margin:0}header,main{max-width:1200px;margin:auto;padding:24px}header{background:#fff;border-bottom:4px solid #087f8c}h1{line-height:1.2}a{color:#086078}section{background:white;padding:24px;margin:24px 0;border:1px solid #ccd7de;border-radius:12px;scroll-margin-top:12px}.visual{overflow:auto;padding:16px 0}.visual svg{max-width:none!important;height:auto;min-width:600px}button{padding:10px 18px;font:inherit;cursor:pointer}button:disabled{cursor:wait}pre{overflow:auto;background:#f4f7fa;padding:16px}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid #d26500;outline-offset:3px}.error{color:#9b2020}nav ul{columns:2;column-width:300px}@media(max-width:640px){header,main{padding:14px}section{padding:14px}.visual svg{min-width:500px}}@media print{button,nav,details{display:none}section{break-inside:avoid}.visual svg{max-width:100%!important;min-width:0}}
</style></head><body><header><h1>DweepOne: visual project guide</h1><p>17 diagrams covering architecture, data, interactions and lifecycle. <a href="feature-visual-map.md">Feature map</a> · <a href="../README.md">Documentation home</a></p><p id="status" role="status">Loading diagrams. Internet access is required for Mermaid 11.17.2.</p><noscript>Enable JavaScript to render diagrams. Mermaid source remains readable below.</noscript><nav aria-label="Diagram index"><ul>'''+nav+'''</ul></nav></header><main>'''+cards+'''</main><script type="module">
const entries='''+data+''';
const status=document.querySelector('#status');
try {
 const {default:mermaid}=await import('https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.esm.min.mjs');
 mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'default'});
 let count=0;
 for (const entry of entries) {
  const section=document.getElementById(entry.id);
  try {
   const {svg}=await mermaid.render('diagram-'+entry.id,entry.code);
   section.querySelector('.visual').innerHTML=svg;
   const button=section.querySelector('button');button.disabled=false;
   button.addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    const a=document.createElement('a');a.href=url;a.download=entry.id+'.svg';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
   });count++;
  } catch(error) {section.querySelector('.visual').textContent='Unable to render: '+error.message;}
 }
 status.textContent=`Rendered ${count} of ${entries.length} diagrams. Scroll wide diagrams horizontally; download SVG to zoom or share.`;
} catch(error) {
 status.classList.add('error');status.textContent='Renderer unavailable. Check internet access or use a Mermaid-capable Markdown preview. Source remains available below.';
}
</script></body></html>'''
(folder/'gallery.html').write_text(page)
print(f'Generated gallery with {len(entries)} diagrams')
