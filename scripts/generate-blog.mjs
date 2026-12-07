import fs from 'node:fs/promises';
import path from 'node:path';
import {marked} from 'marked';

const root=path.resolve(import.meta.dirname,'..');
const pages=path.join(root,'src','pages');
const entries=[
  {slug:'what-is-reiki-healing-beginners-guide',file:'reiki-beginners.md',title:"What Is Reiki Healing? A Complete Beginner’s Guide",description:'An evidence-aware introduction to Reiki, what happens in a session, and questions to ask before you begin.',images:['blog-reiki-session.png','blog-wellness-room.png','blog-wellness-practices.png']},
  {slug:'reiki-healing-mind-body-soul',file:'reiki-experiences.md',title:'10 Benefits of Reiki Healing for Mind, Body and Soul',description:'Explore commonly reported Reiki experiences, with clear context about personal wellbeing and scientific evidence.',images:['blog-reiki-session.png','blog-reiki-experiences.svg','blog-wellness-room.png']}
];
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const head=(title,description)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} – Pure Divine Energy</title><meta name="description" content="${escape(description)}"><link rel="stylesheet" href="/assets/styles/frontend.css?v=journal-refresh-20261207"><link rel="stylesheet" href="/assets/styles/journal.css?v=refresh-20261207"></head><body class="pde-journal-page"><a class="pde-skip-link screen-reader-text" href="#primary">Skip to content</a><!-- include:site-header.html -->`;
const foot=`<!-- include:site-footer.html --><script type="module" src="/assets/scripts/frontend.js"></script><script type="module" src="/assets/scripts/chat.js"></script></body></html>`;
for(const item of entries){
  let text=await fs.readFile(path.join(root,'src','content','blog',item.file),'utf8');
  text=text.replace(/^# [^\n]+\r?\n/,'').replace(/^\*\*Estimated Reading Time:\*\*[^\n]*\r?\n/m,'');
  text=text.replace(/\*\*Image Prompt ([123])[^\n]*\*\*\s*\n[\s\S]*?\*\*Suggested Alt Text:\*\*\s*([^\n]+)(?:\r?\n)?/g,(_,n,alt)=>`\n![${alt.trim()}](/assets/pde/${item.images[Number(n)-1]})\n`);
  text=text.replace(/^# Introduction$/m,'## Introduction');
  text=text.replace(/^# 10 Benefits of Reiki Healing for Mind, Body and Soul$/m,'## 10 Commonly Reported Reiki Experiences');
  text=text.replace(/## Explore More\s+[\s\S]*?(?=## Sources \/ References)/,'## Explore More\n\nLearn more about our [Reiki services](/services/) and [courses](/courses/).\n\n');
  text=text.replace(/## About the Author\s+\*\*Arena Marketing Team\*\*[\s\S]*$/,'');
  const html=marked.parse(text,{gfm:true});
  const out=path.join(pages,'blog',item.slug);await fs.mkdir(out,{recursive:true});
  const page=`${head(item.title,item.description)}<main id="primary" class="journal-post"><div class="journal-post__hero"><div class="journal-wrap"><a class="journal-back" href="/blog/">← All articles</a><span class="journal-kicker">REIKI &amp; WELLBEING</span><h1>${escape(item.title)}</h1><p>${escape(item.description)}</p><span class="journal-meta">12–15 min read · Pure Divine Energy</span></div></div><div class="journal-wrap journal-post__layout"><article class="journal-prose">${html}<div class="journal-end"><h2>Explore your next step</h2><p>Discover our learning paths or ask us a question.</p><a href="/courses/">Explore courses</a> <a href="/contact/">Contact us</a></div></article></div></main>${foot}`;
  await fs.writeFile(path.join(out,'index.html'),page);
}
const cards=entries.map((item,index)=>`<article class="journal-card"><a href="/blog/${item.slug}/"><img src="/assets/pde/${index===0?'blog-reiki-session.png':'blog-wellness-room.png'}" alt="${index===0?'A calm Reiki wellness session':'A peaceful wellness room'}" loading="lazy"><div class="journal-card__body"><span class="journal-kicker">${index===0?'START HERE':'MINDFUL LIVING'} · 12–15 MIN READ</span><h2>${escape(item.title)}</h2><p>${escape(item.description)}</p><span class="journal-card__link">Read article <span aria-hidden="true">↗</span></span></div></a></article>`).join('');
await fs.writeFile(path.join(pages,'blog','index.html'),`${head('Journal','Explore evidence-aware articles about Reiki, learning and wellbeing.')}<main id="primary" class="journal-index"><header class="journal-index__hero"><div class="journal-wrap journal-hero-grid"><div><span class="journal-kicker">THE PURE DIVINE JOURNAL</span><h1>A quieter moment for curious minds.</h1><p>Discover thoughtful, grounded guidance on Reiki and wellbeing—at your own pace.</p><a class="journal-hero-link" href="#journal-articles">Explore the articles <span aria-hidden="true">↓</span></a></div><div class="journal-hero-photo"><img src="/assets/pde/blog-wellness-room.png" alt="A peaceful wellness room" fetchpriority="high"><span>Read · Reflect · Reconnect</span></div></div></header><section class="journal-wrap journal-articles" id="journal-articles" aria-labelledby="journal-articles-title"><div class="journal-articles-head"><div><span class="journal-kicker">EXPLORE THE JOURNAL</span><h2 id="journal-articles-title">Begin wherever you are.</h2></div><p>Honest, accessible reading to help you make informed choices for your wellbeing.</p></div><div class="journal-list">${cards}</div></section></main>${foot}`);
console.log(`Prepared ${entries.length} journal articles.`);
