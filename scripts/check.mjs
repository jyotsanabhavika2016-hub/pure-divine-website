import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const project=path.resolve(import.meta.dirname,'..');
const root=path.join(project,process.env.OUTPUT_DIR||'dist');
async function walk(dir){const files=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);files.push(...(entry.isDirectory()?await walk(file):[file]))}return files}
const files=await walk(root);const htmlFiles=files.filter(file=>file.endsWith('.html'));
const failures=[];const cssFiles=new Set();
const home=await fs.readFile(path.join(root,'index.html'),'utf8');
if(/<meta\s+http-equiv=["']refresh["']/i.test(home)||!home.includes('pde-home-main'))failures.push({file:'index.html',error:'Homepage is missing or unexpectedly redirects'});
for(const required of ['robots.txt','sitemap.xml']){
  try{await fs.access(path.join(root,required))}catch{failures.push({file:required,error:'Missing required SEO file'})}
}
async function checkReference(raw,file,base){
  if(!raw||/^(?:data:|https?:|mailto:|tel:|#|\/\/)/i.test(raw))return;
  let target=raw.split('#')[0].split('?')[0];if(!target)return;
  if(target.startsWith(base)&&base!=='/')target=target.slice(base.length-1);
  const resolved=target.startsWith('/')?path.join(root,decodeURIComponent(target)):path.resolve(path.dirname(file),decodeURIComponent(target));
  try{const stat=await fs.stat(resolved);if(stat.isDirectory())await fs.stat(path.join(resolved,'index.html'));if(resolved.endsWith('.css'))cssFiles.add(resolved)}catch{failures.push({file:path.relative(root,file),reference:raw})}
}
for(const file of htmlFiles){
  const html=await fs.readFile(file,'utf8');const base=html.match(/name="site-base" content="([^"]+)"/)?.[1]||'/';
  const page=path.relative(root,file).split(path.sep).join('/');
  const indexable=!/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["'][^"']*noindex/i.test(html);
  if(!/<meta\b[^>]*\bname=["']viewport["']/i.test(html))failures.push({file:page,reference:'Missing mobile viewport'});
  if(indexable){
    const route=page==='index.html'?'/':`/${page.replace(/index\.html$/,'')}`;
    const canonicals=[...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/gi)];
    if(canonicals.length!==1||canonicals[0][1]!==`https://puredivineenergy.com${route}`)failures.push({file:page,reference:'Missing or incorrect canonical URL'});
    const withoutComments=html.replace(/<!--[\s\S]*?-->/g,'');
    if([...withoutComments.matchAll(/<h1\b/gi)].length!==1)failures.push({file:page,reference:'Page needs exactly one main heading'});
  }
  if(!/<meta\s+name=["']description["']/i.test(html))failures.push({file:path.relative(root,file),reference:'Missing meta description'});
  if(!/<meta\s+property=["']og:title["']/i.test(html))failures.push({file:path.relative(root,file),reference:'Missing Open Graph title'});
  if(html.includes('<!-- include:'))failures.push({file:path.relative(root,file),reference:'Unresolved partial'});
  for(const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g))await checkReference(match[1],file,base);
}
const base=(await fs.readFile(path.join(root,'index.html'),'utf8')).match(/name="site-base" content="([^"]+)"/)?.[1]||'/';
for(const file of cssFiles){const css=await fs.readFile(file,'utf8');for(const match of css.matchAll(/url\(\s*["']?([^)'"\s]+)["']?\s*\)/g))await checkReference(match[1],file,base)}
for(const file of ['scripts/build.mjs','server.mjs','src/assets/scripts/frontend.js','src/assets/scripts/chat.js','src/assets/scripts/tracking.js']){
  const result=spawnSync(process.execPath,['--check',path.join(project,file)],{encoding:'utf8'});
  if(result.status!==0)failures.push({file,error:result.stderr});
}
const unique=[...new Map(failures.map(f=>[JSON.stringify(f),f])).values()];
console.log(JSON.stringify({pages:htmlFiles.length,stylesheets:cssFiles.size,basePath:base,failures:unique},null,2));
if(unique.length)process.exitCode=1;
