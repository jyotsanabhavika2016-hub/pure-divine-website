// Local-only draft editor. It is intentionally not a public authentication service.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const root=path.resolve(import.meta.dirname,'..');
const drafts=path.join(root,'drafts','blog');
const port=Number(process.env.BLOG_ADMIN_PORT||4188);
const token=crypto.randomBytes(32).toString('base64url');
const validName=name=>/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(name);
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
const send=(res,status,body,type='application/json; charset=utf-8')=>{res.writeHead(status,{...headers,'Content-Type':type});res.end(type.startsWith('application/json')?JSON.stringify(body):body)};
await fs.mkdir(drafts,{recursive:true});
http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,`http://127.0.0.1:${port}`);
    if(req.headers.host!==`127.0.0.1:${port}`)return send(res,403,{error:'Forbidden'});
    if(req.method==='GET'&&url.pathname==='/')return send(res,200,await fs.readFile(path.join(root,'admin','index.html'),'utf8'),'text/html; charset=utf-8');
    if(req.method==='GET'&&url.pathname==='/admin.css')return send(res,200,await fs.readFile(path.join(root,'admin','admin.css'),'utf8'),'text/css; charset=utf-8');
    if(req.method==='GET'&&url.pathname==='/admin.js')return send(res,200,await fs.readFile(path.join(root,'admin','admin.js'),'utf8'),'text/javascript; charset=utf-8');
    if(!url.pathname.startsWith('/api/')||req.headers['x-admin-token']!==token)return send(res,403,{error:'Access denied'});
    if(req.headers.origin&&req.headers.origin!==`http://127.0.0.1:${port}`)return send(res,403,{error:'Forbidden origin'});
    if(req.method==='GET'&&url.pathname==='/api/posts'){
      const names=(await fs.readdir(drafts)).filter(validName).sort();
      const posts=await Promise.all(names.map(async name=>{const text=await fs.readFile(path.join(drafts,name),'utf8');const stat=await fs.stat(path.join(drafts,name));return {name,title:text.match(/^#\s+(.+)$/m)?.[1]||name,updated:stat.mtime.toISOString()}}));
      return send(res,200,{posts});
    }
    if(req.method==='GET'&&url.pathname==='/api/post'){
      const name=url.searchParams.get('name')||'';if(!validName(name))return send(res,400,{error:'Invalid name'});
      return send(res,200,{name,content:await fs.readFile(path.join(drafts,name),'utf8')});
    }
    if(req.method==='POST'&&url.pathname==='/api/post'){
      let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>300000)return send(res,413,{error:'Post is too large'})}
      const data=JSON.parse(raw);if(!validName(data.name||'')||typeof data.content!=='string'||!data.content.trim())return send(res,400,{error:'Please provide a valid filename and content'});
      const file=path.join(drafts,data.name);if(data.create){try{await fs.writeFile(file,data.content,{flag:'wx'})}catch(e){if(e.code==='EEXIST')return send(res,409,{error:'A draft with this name already exists'});throw e}}else await fs.writeFile(file,data.content);
      return send(res,200,{saved:true});
    }
    return send(res,404,{error:'Not found'});
  }catch(e){return send(res,e.code==='ENOENT'?404:500,{error:e.code==='ENOENT'?'Draft not found':'Could not complete the request'})}
}).listen(port,'127.0.0.1',()=>console.log(`Local blog admin: http://127.0.0.1:${port}/#${token}\nKeep this private link to yourself. Drafts remain local and are not published.`));
