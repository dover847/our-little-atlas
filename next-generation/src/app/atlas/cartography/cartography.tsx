"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import catalogData from "@/data/cartography.json";
type Person="Danny"|"Mia";
type Answer={choice:string;reflection:string;at:string;version:string};
type Page={id:string;who:Person;scope:"shared"|"individual";title:string;text:string;at:string};
type Group={id:string;en:string;zh:string;kind:string;items:{id:string;en:string;zh:string;prompt?:string}[]};
const groups:Group[]=catalogData.groups;
const people:Person[]=["Danny","Mia"];
const choiceLabel=(code:string)=>catalogData.choices.find(c=>c[0]===code)?.join(" · ")||"";
type Archive={viewer:Person;cartography?:{answers?:Record<string,Partial<Record<Person,Answer>>>;notes?:Page[]}};
type Draft={id:string;choice:string;reflection:string;version:string|null};
async function request(action:string,body?:Record<string,unknown>){
 const response=await fetch("/api/legacy/"+action,{cache:"no-store",...(body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 const data=await response.json();
 if(!response.ok)throw Error(data.error||"Atlas is unavailable");
 return data;
}
export function Cartography(){
 const [archive,setArchive]=useState<Archive|null>(null),[error,setError]=useState(""),[message,setMessage]=useState("");
 const [groupId,setGroupId]=useState(groups[0].id),[itemId,setItemId]=useState(groups[0].items[0].id),[query,setQuery]=useState("");
 const [mode,setMode]=useState<"map"|"notebooks">("map"),[draft,setDraft]=useState<Draft|null>(null);
 const [busy,setBusy]=useState(false),[noteBusy,setNoteBusy]=useState(false),[scope,setScope]=useState("individual"),[title,setTitle]=useState(""),[text,setText]=useState(""),[filter,setFilter]=useState("all");
 const [dirty,setDirty]=useState(false);
 const requestSeq=useRef(0), appliedSeq=useRef(0);
 const reload=useCallback(async()=>{const seq=++requestSeq.current;try{const data=await request("state") as Archive;if(seq<appliedSeq.current)return;appliedSeq.current=seq;setArchive(data);setError("");}catch(e){if(seq>=appliedSeq.current)setError(e instanceof Error?e.message:"Could not load Atlas");}},[]);
 useEffect(()=>{void reload();const timer=window.setInterval(()=>void reload(),5000);return()=>window.clearInterval(timer)},[reload]);
 const group=groups.find(g=>g.id===groupId)||groups[0];
 const items=group.items.filter(i=>(i.en+" "+i.zh+" "+(i.prompt||"")).toLowerCase().includes(query.toLowerCase().trim()));
 const item=group.items.find(i=>i.id===itemId)||group.items[0];
 const answers=archive?.cartography?.answers, saved=archive?answers?.[item.id]?.[archive.viewer]:undefined;
 useEffect(()=>{if(!archive||dirty||busy)return;setDraft({id:item.id,choice:saved?.choice||"",reflection:saved?.reflection||"",version:saved?.version||null});},[archive,item.id,saved,dirty,busy]);
 function move(g:Group,id:string){if(busy)return;if(dirty&&!window.confirm("Discard unsaved response? / 放弃未保存的回答？"))return;setDirty(false);setDraft(null);setGroupId(g.id);setItemId(id);setMessage("");}
 async function save(e:FormEvent){e.preventDefault();if(!draft||draft.id!==item.id||busy)return;setBusy(true);setMessage("");try{await request("cartography-answer",{item:draft.id,choice:group.kind==="assessment"?draft.choice:"",reflection:draft.reflection,version:draft.version});await reload();setDirty(false);setMessage("Saved · 已保存");}catch(e){setMessage(e instanceof Error?e.message:"Unable to save");}finally{setBusy(false)}}
 async function saveNote(e:FormEvent){e.preventDefault();if(noteBusy)return;setNoteBusy(true);setMessage("");try{await request("cartography-note",{scope,title,text});setTitle("");setText("");await reload();setMessage("Page saved · 已保存");}catch(e){setMessage(e instanceof Error?e.message:"Unable to save")}finally{setNoteBusy(false)}}
 const notes=(archive?.cartography?.notes||[]).filter(n=>filter==="all"||filter==="shared"&&n.scope==="shared"||n.scope==="individual"&&n.who===filter);
 const comparison=(id:string)=><div className="cartography-pair">{people.map(p=>{const a=answers?.[id]?.[p];return <article key={p} className="cartography-perspective"><strong>{p}</strong>{a?<><small>{new Date(a.at).toLocaleString()}</small>{a.choice&&<p>{choiceLabel(a.choice)}</p>}{a.reflection&&<p className="cartography-words">{a.reflection}</p>}</>:<p>Not recorded · 暂未记录</p>}</article>})}</div>;
 return <div className="cartography">
 <section className="atlas-feature-panel"><p>Explore freely, without scoring or expectations. Every question is optional. Share only what you want. 自由探索，不打分，不预设期待。每一题都可跳过。</p><p className="cartography-muted">Saved perspectives and these notebooks are visible to both members of your private space. Only your own signed-in account can save your perspective. 保存的视角和笔记双方可见；只能用自己的账户保存自己的回答。</p><div className="cartography-actions"><button type="button" aria-pressed={mode==="map"} onClick={()=>{setMode("map");setMessage("")}}>Map & exercises · 地图与练习</button><button type="button" aria-pressed={mode==="notebooks"} onClick={()=>{setMode("notebooks");setMessage("")}}>Notebooks · 笔记</button></div></section>
 {error&&<div className="atlas-alert" role="alert">{error}<button onClick={()=>void reload()}>Retry · 重试</button></div>}
 {!archive?<p className="atlas-loading">Loading our private map…</p>:mode==="map"?<>
 <section className="atlas-feature-panel"><h2>Explore the map · 探索地图</h2><label>Chapter · 章节<select value={group.id} disabled={busy} onChange={e=>{const g=groups.find(x=>x.id===e.target.value);if(g){move(g,g.items[0].id);setQuery("")}}}>{groups.map(g=><option value={g.id} key={g.id}>{g.en} · {g.zh}</option>)}</select></label>
 <label>Find a topic · 搜索<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="English / 中文"/></label>
 <div className="cartography-items" aria-label="Topics">{items.map(i=><button type="button" disabled={busy} aria-pressed={item.id===i.id} key={i.id} onClick={()=>move(group,i.id)}>{i.en} · {i.zh}</button>)}{!items.length&&<p>No matching topics · 没有结果</p>}</div>
 <p className="cartography-muted">{people.map(p=>p+": "+group.items.filter(i=>answers?.[i.id]?.[p]).length+"/"+group.items.length+" recorded").join(" · ")} (not a score / 非评分)</p></section>
 <section className="atlas-feature-panel"><h2>{item.en} · {item.zh}</h2><p>{item.prompt||"What does this mean in your own experience? / 它在你的体验中意味着什么？"}</p><p className="cartography-muted">Writing as · 署名：{archive.viewer}</p>
 {draft?.id===item.id&&<form onSubmit={save}>{group.kind==="assessment"&&<label>My experience · 我的体验<select value={draft.choice} disabled={busy} onChange={e=>{setDraft({...draft,choice:e.target.value});setDirty(true)}}><option value="">No selection · 未选择</option>{catalogData.choices.map(c=><option key={c[0]} value={c[0]}>{c.join(" · ")}</option>)}</select></label>}<label>My words (optional) · 我的想法（可选）<textarea rows={6} maxLength={10000} disabled={busy} value={draft.reflection} onChange={e=>{setDraft({...draft,reflection:e.target.value});setDirty(true)}}/></label><div className="cartography-actions"><button type="submit" disabled={busy}>{busy?"Saving…":"Save my perspective · 保存"}</button><button type="button" disabled={busy} onClick={()=>{if(!dirty||window.confirm("Discard unsaved response?")){setDirty(false);setDraft({id:item.id,choice:saved?.choice||"",reflection:saved?.reflection||"",version:saved?.version||null});setMessage("")}}}>Reload saved · 重新加载</button></div>{dirty&&<small>Unsaved draft · 尚未保存</small>}</form>}</section>
 <section className="atlas-feature-panel"><h2>Two perspectives · 两种视角</h2>{comparison(item.id)}</section><details className="atlas-feature-panel"><summary>Compare the entire chapter · 对照整章</summary>{group.items.map(i=><div key={i.id} className="cartography-overview"><h3>{i.en} · {i.zh}</h3>{comparison(i.id)}</div>)}</details>
 </>:<><section className="atlas-feature-panel"><h2>Write freely · 自由书写</h2><p>Anything you wish to remember, discover or share. / 任何你想记住、发现或分享的事。</p><form onSubmit={saveNote}><label>Notebook · 笔记本<select value={scope} disabled={noteBusy} onChange={e=>setScope(e.target.value)}><option value="individual">My individual notebook (shared view) · 我的个人笔记（双方可见）</option><option value="shared">Our shared notebook · 共同笔记</option></select></label><label>Title (optional) · 标题<input value={title} maxLength={160} disabled={noteBusy} onChange={e=>setTitle(e.target.value)}/></label><label>Your words · 你的文字<textarea value={text} maxLength={15000} rows={7} required disabled={noteBusy} onChange={e=>setText(e.target.value)}/></label><p className="cartography-muted">Writing as · 署名：{archive.viewer}</p><button type="submit" disabled={noteBusy}>{noteBusy?"Saving…":"Add a page · 添加一页"}</button></form></section><section className="atlas-feature-panel"><h2>Our pages · 我们的笔记</h2><label>Browse · 浏览<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All notebooks · 全部</option><option value="Danny">Danny’s notebook</option><option value="Mia">Mia’s notebook</option><option value="shared">Shared notebook · 共同笔记</option></select></label>{notes.map(n=><article className="cartography-perspective" key={n.id}><small>{n.who} · {n.scope==="shared"?"Shared / 共同":"Individual / 个人"} · {new Date(n.at).toLocaleString()}</small>{n.title&&<h3>{n.title}</h3>}<p className="cartography-words">{n.text}</p></article>)}{!notes.length&&<p>A blank page awaits. · 等待你的第一页。</p>}</section></>}
 {message&&<p className="atlas-alert cartography-status" role="status">{message}</p>}
 </div>;
}
