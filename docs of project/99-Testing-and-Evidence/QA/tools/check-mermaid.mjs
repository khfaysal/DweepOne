// Temporary parser dependencies remain outside the application repository.
// Usage: node this-file.mjs /tmp/dweep-doc-tools/node_modules
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const modules=process.argv[2];
if(!modules) throw new Error('Supply temporary node_modules containing mermaid and jsdom');
const {JSDOM}=await import(pathToFileURL(path.resolve(modules,'jsdom/lib/api.js')));
const dom=new JSDOM('<!doctype html><html><body></body></html>');
globalThis.window=dom.window;globalThis.document=dom.window.document;
const {default:mermaid}=await import(pathToFileURL(path.resolve(modules,'mermaid/dist/mermaid.esm.mjs')));
mermaid.initialize({startOnLoad:false,securityLevel:'strict'});
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const results=[];
for(const name of (await fs.readdir(path.join(root,'05-Diagrams'))).filter(n=>n.endsWith('.md')).sort()) {
 const text=await fs.readFile(path.join(root,'05-Diagrams',name),'utf8');
 for(const [,code] of text.matchAll(/```mermaid\s*\n([\s\S]*?)```/g)) {
  try {await mermaid.parse(code);results.push({file:name,status:'PASS'});}
  catch(error){results.push({file:name,status:'FAIL',error:error.message});}
 }
}
const pkg=JSON.parse(await fs.readFile(path.resolve(modules,'mermaid/package.json'),'utf8'));
const report={tool:'mermaid.parse',version:pkg.version,scope:'Syntax parsing only; no SVG rendering or visual inspection',total:results.length,passed:results.filter(r=>r.status==='PASS').length,results};
await fs.writeFile(path.join(root,'99-Testing-and-Evidence/QA/evidence/mermaid-syntax.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
if(report.passed!==17||report.total!==17)process.exitCode=1;
