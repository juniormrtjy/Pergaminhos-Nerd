/* Leitor de crônicas: corpo sem HTML arbitrário, índice e XP. */
(() => {
"use strict";
const {el,url,card,storage,toast}=window.Realm;
const slug=document.body.dataset.post,post=window.ROBB_POSTS.find(p=>p.slug===slug);
const article=document.getElementById("post-article");if(!article||!post)return;
document.title=post.title+" · Pergaminhos Nerd";
document.querySelector('meta[name="description"]').content=post.description;
article.querySelector("[data-post-category]").textContent=post.category;
article.querySelector("h1").textContent=post.title;
// Structured inline content preserves emphasis and links without injecting HTML.
function appendInline(parent,tokens){
 tokens.forEach(token=>{
  if(token.type==="text"){parent.append(document.createTextNode(token.text));return;}
  if(!["strong","em","a"].includes(token.type))return;
  const node=el(token.type);
  if(token.type==="a"){
   try{const target=new URL(token.href);if(target.protocol!=="https:")return;node.href=target.href;}catch{return;}
  }
  appendInline(node,token.children||[]);parent.append(node);
 });
}
const description=article.querySelector("[data-post-description]");
description.replaceChildren();
if(post.subtitle)appendInline(description,post.subtitle);else description.textContent=post.description;
const date=article.querySelector("[data-post-date]");date.dateTime=post.date;date.textContent=new Date(post.date+"T12:00:00").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"});
article.querySelector("[data-post-time]").textContent=post.readingTime+" min de leitura";
const content=article.querySelector(".post-content"),toc=document.querySelector(".post-toc");let sectionNumber=0;
content.replaceChildren();
toc.replaceChildren();
post.body.forEach(block=>{
 if(block.type==="hr"){content.append(el("hr"));return;}
 if(block.type==="list"){
  const list=el("ul","");
  block.items.forEach(item=>{const li=el("li","");if(item.inline)appendInline(li,item.inline);else li.append(el("strong","",item.label),document.createTextNode(" "+item.text));list.append(li);});
  content.append(list);return;
 }
 const tag=["h2","h3"].includes(block.type)?block.type:block.type==="quote"?"blockquote":"p";const node=el(tag);
 if(block.inline)appendInline(node,block.inline);else node.textContent=block.text;
 if(tag==="h2"||tag==="h3")node.id=block.id||"capitulo-"+(++sectionNumber);
 if(tag==="h2"){const link=el("a","",node.textContent);link.href="#"+node.id;toc.append(link);}
 content.append(node);
});
const related=document.querySelector("[data-related-posts]");
const relatedPosts=window.ROBB_POSTS.filter(p=>p.slug!==slug).slice(0,2);
related.closest(".related-posts").hidden=relatedPosts.length===0;
relatedPosts.forEach(p=>related.append(card(p)));
const save=document.getElementById("save-post");
function saveLabel(){const isSaved=storage.get("saved",[]).includes(slug);save.textContent=isSaved?"✓ Crônica guardada":"＋ Guardar crônica";save.setAttribute("aria-pressed",String(isSaved));}
saveLabel();save.addEventListener("click",()=>{const bookmarks=new Set(storage.get("saved",[]));if(bookmarks.has(slug))bookmarks.delete(slug);else bookmarks.add(slug);if(!storage.set("saved",[...bookmarks]))toast("O navegador não permitiu guardar esta crônica.");saveLabel();});
/* Atualiza XP de leitura. Só o texto conta; comentários não alongam a jornada. */
const progress=document.getElementById("reading-progress"),label=document.getElementById("xp-value"),fill=document.querySelector(".xp-fill"),mobile=document.querySelector(".reading-mobile>div"),status=document.getElementById("journey-status"),completion=document.querySelector("[data-completion]");
let completed=false,pending=false;
function update(){
 pending=false;
 const end=content.getBoundingClientRect().bottom+scrollY;
 const start=content.getBoundingClientRect().top+scrollY;
 const percent=Math.max(0,Math.min(100,Math.round((scrollY+innerHeight-start)/Math.max(1,end-start)*100)));
 progress.setAttribute("aria-valuenow",String(percent));label.textContent=percent+"%";fill.style.width=percent+"%";mobile.style.width=percent+"%";
 if(percent===100&&!completed){completed=true;fill.classList.add("complete");status.textContent="+100 XP · Crônica concluída.";completion.textContent="JORNADA CONCLUÍDA · 100%";
 const read=new Set(storage.get("read",[]));if(!read.has(slug)){read.add(slug);storage.set("read",[...read]);toast("+100 XP · Mais uma história no seu repertório.");}}
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule);update();
})();
