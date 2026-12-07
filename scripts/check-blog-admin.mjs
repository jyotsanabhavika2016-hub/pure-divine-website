import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const port=4197;
const child=spawn(process.execPath,[path.join(import.meta.dirname,'blog-admin.mjs')],{env:{...process.env,BLOG_ADMIN_PORT:String(port)},stdio:['ignore','pipe','pipe']});
let output='';let token;
try{
  for await(const chunk of child.stdout){output+=chunk;const match=output.match(/#([A-Za-z0-9_-]{40,})/);if(match){token=match[1];break}}
  assert.ok(token,'server should provide a private link');
  const base=`http://127.0.0.1:${port}`;
  assert.equal((await fetch(`${base}/api/posts`)).status,403,'API requires a token');
  assert.equal((await fetch(`${base}/api/posts`,{headers:{'X-Admin-Token':token,Origin:'http://example.com'}})).status,403,'cross-origin requests are rejected');
  const auth={'X-Admin-Token':token};
  const listing=await (await fetch(`${base}/api/posts`,{headers:auth})).json();assert.ok(Array.isArray(listing.posts));
  assert.equal((await fetch(`${base}/api/post?name=..%2Fpackage.json`,{headers:auth})).status,400,'invalid paths are rejected');
  const filename=`test-admin-${Date.now()}.md`;
  try{
    const data=JSON.stringify({name:filename,content:'# Test draft\n\nHello.\n',create:true});
    assert.equal((await fetch(`${base}/api/post`,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:data})).status,200);
    assert.equal((await fetch(`${base}/api/post`,{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:data})).status,409,'new draft cannot overwrite existing file');
    const saved=await (await fetch(`${base}/api/post?name=${filename}`,{headers:auth})).json();assert.match(saved.content,/Hello/);
  }finally{await fs.rm(path.join(import.meta.dirname,'..','drafts','blog',filename),{force:true})}
  console.log('Blog draft editor checks passed.');
}finally{child.kill();await once(child,'exit').catch(()=>{})}
