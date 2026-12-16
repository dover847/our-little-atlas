"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
 ArrowLeft, Bell, BookOpen, Camera, Check, ChevronRight, CloudSun, Compass,
 Feather, Heart, Images, Leaf, Lightbulb, Map, Menu, MessageCircleHeart,
 NotebookPen, Orbit, Palette, PenLine, Plus, Search, Settings2, Sparkles,
 WandSparkles, X
} from "lucide-react";
import { SharedThemeSync } from "@/components/shared-theme-sync";
import { PresencePulse } from "@/components/presence-pulse";
type Activity={id:number;title:string;category:string;description:string};
type AtlasEntry={id:string;who:string;at:string;[key:string]:any};
type AtlasState={
 activities:Activity[];viewer:"Danny"|"Mia";revision:number;
 selected:number|null;favorites:number[];notes:Record<string,Record<string,string>>;
 journal:AtlasEntry[];weather:Record<string,any>;capsules:AtlasEntry[];
 ideas:AtlasEntry[];mirrors:AtlasEntry[];clarity:AtlasEntry[];assumptions:AtlasEntry[];
 spins:{id:number;who:string;at:string}[];
};
type NavTab="library"|"journal"|"weather"|"capsules"|"memories"|"understanding"|"ideas"|"notes"|"play";
const sections:{id:NavTab;name:string;icon:typeof BookOpen;hint:string}[]=[
 {id:"library",name:"Our Atlas",icon:Compass,hint:"Activities & notes"},
 {id:"journal",name:"Our Journal",icon:BookOpen,hint:"Words and replies"},
 {id:"weather",name:"Emotional Weather",icon:CloudSun,hint:"Our present feelings"},
 {id:"capsules",name:"Time Capsules",icon:Camera,hint:"Messages for later"},
 {id:"memories",name:"Memory Gallery",icon:Images,hint:"What time has given us"},
 {id:"understanding",name:"Understanding",icon:Heart,hint:"Clarity & recognition"},
 {id:"ideas",name:"Our Ideas",icon:Lightbulb,hint:"Possibilities to explore"},
 {id:"play",name:"Play Together",icon:Sparkles,hint:"Small adventures for two"},
 {id:"notes",name:"Shared Writing",icon:Feather,hint:"Our private studio"},
];
const playDecks = {
 "Curiosity · 好奇": [
  ["An object with a secret", "藏着故事的物品", "Find an object near you. Let the other ask three questions before you tell its story.", "各自找一个身边的物品，让对方问三个问题，再讲述它的故事。"],
  ["A different universe", "另一个宇宙", "Invent an alternate version of today. What small change would have made it completely different?", "想象另一个版本的今天。哪一个小变化会让它完全不同？"],
  ["Teach me something", "教我一件事", "Take turns teaching something in three minutes. The listener gets one question.", "轮流用三分钟教对方一件事，听的人可以提一个问题。"],
  ["Three doors", "三扇门", "Imagine three doors: one to the past, one to the future, one to somewhere unknown. Which would you open and why?", "想象三扇门，分别通向过去、未来和未知。你会打开哪一扇？为什么？"],
 ],
 "Creativity · 创意": [
  ["A story in six lines", "六行故事", "Take turns adding one sentence to a story. Stop at six and give it a title together.", "轮流为故事添加一句话，写到六句后一起取个标题。"],
  ["Two photographs, one title", "两张照片，一个标题", "Each take a photograph of your surroundings, then invent a title that connects both pictures.", "各自拍一张周围的照片，再一起想一个能连接两张照片的标题。"],
  ["A tiny imaginary café", "想象中的小咖啡馆", "Design a café together: one chooses the menu, the other chooses the atmosphere. Then switch.", "一起设计一家咖啡馆：一个人选菜单，另一个人设计氛围，然后交换。"],
  ["Our invented word", "我们创造的词", "Make up a word for a feeling or experience that has no convenient name. Give it a definition.", "为一种难以命名的感受或经历创造一个词，并为它下定义。"],
 ],
 "Adventure · 探索": [
  ["The mystery destination", "神秘目的地", "Each choose a place without naming it. Give three clues and let the other guess.", "各自选一个地方，不说名字，给出三个线索让对方猜。"],
  ["A shared tasting", "一起品尝", "Choose a food or drink you can both find. Taste it separately and compare your descriptions.", "选一种两人都能找到的食物或饮品，各自品尝，再比较感受。"],
  ["Five-minute expedition", "五分钟探险", "Walk for five minutes somewhere safe and bring back one observation you would usually overlook.", "在安全的地方散步五分钟，分享一个平时容易忽略的发现。"],
  ["Build a future afternoon", "设计未来的下午", "One chooses the place, the other chooses an activity. Together imagine the afternoon.", "一个人选地点，另一个人选活动，一起想象那个下午。"],
 ],
 "Reflection · 思考": [
  ["Two interpretations", "两种理解", "Choose an ordinary experience and describe it from two very different perspectives.", "选择一件日常小事，试着从两个截然不同的角度描述它。"],
  ["Something that changed", "有所改变", "Share one idea you have reconsidered recently and what helped you see it differently.", "分享最近重新思考过的一个观点，以及是什么让你有了新的理解。"],
  ["A small appreciation", "小小的欣赏", "Name something you appreciate about the other person's way of seeing the world, with a specific example.", "举一个具体例子，说说你欣赏对方看待世界的哪一种方式。"],
  ["The future postcard", "未来的明信片", "Write two lines to your future selves about what you would like to keep discovering.", "给未来的自己写两句话，记录还想继续探索的事。"],
 ],
} as const;
type PlayDeck=keyof typeof playDecks;
function formatDate(value:unknown){
 const date=new Date(String(value||""));
 return Number.isNaN(date.valueOf())?"":date.toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"});
}
async function capsulePhoto(file:File):Promise<string>{
 if(file.type&&!file.type.startsWith("image/"))throw Error("Please choose a photograph.");
 if(file.size>20_000_000)throw Error("This photograph is too large.");
 const image=await createImageBitmap(file);
 const maxSide=600,scale=Math.min(1,maxSide/Math.max(image.width,image.height));
 const canvas=document.createElement("canvas");
 canvas.width=Math.max(1,Math.round(image.width*scale));
 canvas.height=Math.max(1,Math.round(image.height*scale));
 const context=canvas.getContext("2d");
 if(!context){image.close();throw Error("Your browser cannot prepare photographs.");}
 context.drawImage(image,0,0,canvas.width,canvas.height);image.close();
 for(const quality of [.75,.55,.38,.25]){
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
  if(blob&&blob.size<125000){
   return await new Promise<string>((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(Error("Could not read that photo."));
    reader.readAsDataURL(blob);
   });
  }
 }
 throw Error("Choose a smaller image for the capsule.");
}

export function ModernAtlas({spaceId,initialTab,initialActivity}:{
 spaceId:string;initialTab:string;initialActivity:number|null;
}){
 const [tab,setTab]=useState<NavTab>(initialTab as NavTab);
 const [data,setData]=useState<AtlasState|null>(null);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("all");
 const [showCount,setShowCount]=useState(24);
 const [chosen,setChosen]=useState<number|null>(initialActivity);
 const [notesDraft,setNotesDraft]=useState("");
 const noteOwnerKey=useRef<string|null>(null);
 const [understandingTab,setUnderstandingTab]=useState<"mirror"|"clarity"|"assumptions">("mirror");
 const [answerDrafts,setAnswerDrafts]=useState<Record<string,string>>({});
 const [moodEmoji,setMoodEmoji]=useState("✨");
 const [journalType,setJournalType]=useState("Memory");
 const [journalSearch,setJournalSearch]=useState("");
 const [journalFilter,setJournalFilter]=useState("all");
 const [favoritesOnly,setFavoritesOnly]=useState(false);
 const [playDeck,setPlayDeck]=useState<PlayDeck>("Curiosity · 好奇");
 const [playIndex,setPlayIndex]=useState(0);
 const [playDraft,setPlayDraft]=useState("");
 const playCard=playDecks[playDeck][playIndex % playDecks[playDeck].length];
 useEffect(()=>{setTab(initialTab as NavTab);},[initialTab]);
 useEffect(()=>{if(initialActivity)setChosen(initialActivity);},[initialActivity]);
 async function refresh(){
  try{
   const response=await fetch("/api/legacy/state",{cache:"no-store",credentials:"same-origin"});
   if(!response.ok)throw Error(response.status===401?"Please sign in again":"Unable to connect to your shared Atlas.");
   const incoming=await response.json() as AtlasState;
   if(!Array.isArray(incoming.activities))throw Error("Your Atlas could not load.");
   setData(incoming);
  }catch(e){setMessage(e instanceof Error?e.message:"Your shared Atlas is temporarily unavailable.");}
  finally{setLoading(false);}
 }
 useEffect(()=>{
  void refresh();
  const interval=window.setInterval(()=>{if(!document.hidden&&!busy)void refresh();},15000);
  const focused=()=>{if(!document.hidden&&!busy)void refresh()};
  window.addEventListener("focus",focused);
  return()=>{window.clearInterval(interval);window.removeEventListener("focus",focused)};
 },[busy]);
 const activities=data?.activities||[];
 const categories=useMemo(()=>[...new Set(activities.map(a=>a.category))].sort(),[activities]);
 const visible=useMemo(()=>activities.filter(a=>
  (category==="all"||a.category===category)&&
  (!favoritesOnly||!!data?.favorites?.includes(a.id))&&
  (a.title+" "+a.description+" "+a.category).toLowerCase().includes(search.toLowerCase().trim())
 ),[activities,category,search,favoritesOnly,data?.favorites]);
 const selected=activities.find(a=>a.id===chosen);
 useEffect(()=>{
  if(!data||chosen===null)return;
  const key=data.viewer+":"+chosen;
  if(noteOwnerKey.current===key)return;
  noteOwnerKey.current=key;
  setNotesDraft(data.notes?.[String(chosen)]?.[data.viewer]||"");
 },[data,chosen]);
 async function perform(action:string,body:Record<string,unknown>,form?:HTMLFormElement){
  if(busy)return false;
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/legacy/"+action,{
    method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)
   });
   const result=await response.json() as {error?:string};
   if(!response.ok)throw Error(result.error||"The Atlas couldn't save that change.");
   if(form)form.reset();
   await refresh();
   setMessage("Saved to our shared Atlas ♡");
   return true;
  }catch(e){setMessage(e instanceof Error?e.message:"Could not save your changes.");return false;}
  finally{setBusy(false);}
 }
 async function handleForm(e:FormEvent<HTMLFormElement>,action:string,extra:Record<string,unknown>={}){
  e.preventDefault();
  if(busy)return;
  const form=e.currentTarget;
  const formData=new FormData(form);
  const fields:Record<string,unknown>={...extra};
  for(const [key,value] of formData.entries()){
   if(value instanceof File)continue;
   fields[key]=value;
  }
  if(action==="capsule"){
   const photo=formData.get("photoUpload");
   if(photo instanceof File&&photo.size){
    setBusy(true);
    try{fields.photo=await capsulePhoto(photo);}
    catch(error){setMessage(error instanceof Error?error.message:"Unable to prepare the capsule photograph.");setBusy(false);return;}
    setBusy(false);
   }
  }
  await perform(action,fields,form);
 }
 function openActivity(a:Activity){
  noteOwnerKey.current=null;
  setChosen(a.id);setNotesDraft(data?.notes?.[String(a.id)]?.[data.viewer]||"");
 }
 function closeActivity(){noteOwnerKey.current=null;setChosen(null);setNotesDraft("");}
 function reply(entry:AtlasEntry,action:"journal-comment"|"clarity-reply"|"mirror-answer",kind?:string){
  const key=entry.id+(kind||"");
  const value=answerDrafts[key]||"";
  if(!value.trim())return;
  const body=action==="journal-comment"?{id:entry.id,text:value}:
   action==="clarity-reply"?{id:entry.id,message:value}:
   {id:entry.id,kind,answer:value};
  void perform(action,body).then(ok=>{if(ok)setAnswerDrafts(current=>({...current,[key]:""}))});
 }
 function replyBox(entry:AtlasEntry,action:"journal-comment"|"clarity-reply"|"mirror-answer",kind?:string){
  const key=entry.id+(kind||"");
  return <div className="atlas-inline-reply">
    <input aria-label="Write a reply" value={answerDrafts[key]||""}
      maxLength={action==="journal-comment"?1200:2000}
      onChange={e=>setAnswerDrafts(old=>({...old,[key]:e.target.value}))}
      placeholder={action==="mirror-answer"?"Offer your perspective…":"Leave a thoughtful reply…"}/>
    <button disabled={busy||!(answerDrafts[key]||"").trim()} onClick={()=>reply(entry,action,kind)}>Send</button>
  </div>;
 }
 function exportMemories(){
  if(!data)return;
  const exportable={
   exportedAt:new Date().toISOString(),
   writtenMemories:(data.journal||[]).filter(m=>m.type==="Memory").map(m=>({
    id:m.id,who:m.who,at:m.at,title:m.title,text:m.text,mood:m.mood
   })),
   openedTimeCapsules:(data.capsules||[]).filter(c=>!c.sealed).map(c=>({
    id:c.id,who:c.who,at:c.at,title:c.title,message:c.message,openAt:c.openAt,
    hadPhotograph:!!c.photo
   })),
  };
  const blob=new Blob([JSON.stringify(exportable,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download="our-little-atlas-visible-memories.json";
  link.click();
  URL.revokeObjectURL(url);
 }
 const activeWeather=(person:string)=>{
  const weather=data?.weather?.[person];
  if(!weather)return null;
  if(weather.expiresAt&&Date.parse(weather.expiresAt)<Date.now())return null;
  return weather;
 };
 const inner=()=>{
 if(tab==="notes")return <div className="atlas-feature-panel">
  <div className="atlas-feature-heading"><Feather/><div><h2>Shared writing & notifications</h2><p>Our longer thoughts have their own space, with revisions and comments.</p></div></div>
  <Link className="atlas-action-link" href={"/atlas/writing"}>Open our shared writing studio <ChevronRight size={16}/></Link>
  <Link className="atlas-action-link secondary" href={"/atlas/writing#activity"}>See our activity and notifications <ChevronRight size={16}/></Link>
 </div>;
 if(tab==="play")return <div className="atlas-feature-panel">
  <div className="atlas-feature-heading"><Sparkles/><div><h2>Play together · 一起玩</h2><p>Small adventures to share from anywhere. 自由参与，无需计分。</p></div></div>
  <div className="atlas-segmented" style={{flexWrap:"wrap"}}>{(Object.keys(playDecks) as PlayDeck[]).map(deck=><button type="button" key={deck} aria-pressed={deck===playDeck} className={deck===playDeck?"chosen":""} onClick={()=>{setPlayDeck(deck);setPlayIndex(0);}}>{deck}</button>)}</div>
  <article className="atlas-story-card" style={{marginTop:16,padding:22,background:"linear-gradient(135deg,#fffaf2,#f3e9f4)",color:"#483e48"}}>
   <span className="atlas-item-type">DISCOVERY CARD · {playIndex+1} / {playDecks[playDeck].length}</span>
   <h3 style={{fontSize:26,marginTop:10}}>{playCard[0]}</h3><p lang="zh-Hans" style={{marginTop:6,fontSize:15}}>{playCard[1]}</p>
   <p style={{lineHeight:1.6,marginTop:12}}>{playCard[2]}</p><p lang="zh-Hans" style={{lineHeight:1.6,marginTop:8}}>{playCard[3]}</p>
   <div className="atlas-item-actions" style={{marginTop:14,flexWrap:"wrap",gap:10}}>
    <button type="button" onClick={()=>setPlayIndex(i=>(i+1)%playDecks[playDeck].length)}>Next card · 下一张 <ChevronRight size={15}/></button>
    <button type="button" disabled={busy} onClick={()=>void perform("idea",{title:playCard[0],text:playCard[2]+"\\n"+playCard[3]})}>Save as a shared plan <Heart size={16}/></button>
   </div>
  </article>
  <form className="atlas-entry-form" onSubmit={async e=>{e.preventDefault();if(!playDraft.trim())return;const ok=await perform("journal",{type:"Reflection",title:playCard[0],text:playCard[2]+"\\n\\n"+playDraft.trim()});if(ok)setPlayDraft("");}}>
   <h3>Keep what you discover · 记录发现</h3>
   <label>Our thoughts, answers or discoveries<textarea value={playDraft} onChange={e=>setPlayDraft(e.target.value)} maxLength={4500} rows={5} required placeholder="What did we discover together?"/></label>
   <button className="atlas-submit" disabled={busy||!playDraft.trim()}>Save to our journal <Heart size={16}/></button>
  </form>
  <Link className="atlas-action-link" href="/atlas?tab=journal">Read or reply to our discoveries <ChevronRight size={16}/></Link>
  <Link className="atlas-action-link secondary" href="/wheel">Try our shared activity wheel <Orbit size={16}/></Link>
 </div>;
 if(tab==="library")return <>
  <div className="atlas-feature-panel">
   <div className="atlas-feature-heading"><Compass/><div><h2>An atlas of possibilities</h2><p>Choose an activity, discover our notes, or add it to our favorites.</p></div></div>
   <div className="atlas-filterbar">
    <label className="atlas-search"><Search size={17}/><input value={search} onChange={e=>{setSearch(e.target.value);setShowCount(24)}} placeholder="Find an adventure…" aria-label="Search activities"/></label>
    <select aria-label="Filter activity category" value={category} onChange={e=>{setCategory(e.target.value);setShowCount(24)}}>
     <option value="all">Every category</option>{categories.map(c=><option key={c}>{c}</option>)}
    </select>
   </div>
   <button type="button" className="atlas-load-more" aria-pressed={favoritesOnly} onClick={()=>{setFavoritesOnly(v=>!v);setShowCount(24)}}>{favoritesOnly?"Show all activities":"♡ Show our favorites"}</button>
   <p className="atlas-count">{visible.length} shared adventures · <Link href="/wheel">Let the wheel choose <Orbit size={13}/></Link></p>
   <div className="atlas-activity-grid">{visible.slice(0,showCount).map(a=><article key={a.id} className="atlas-activity-card">
      <span className="atlas-item-type">{a.category}</span><h3>{a.title}</h3><p>{a.description}</p>
      <div className="atlas-item-actions"><button onClick={()=>openActivity(a)}>Open our notes <ChevronRight size={15}/></button>
       <button type="button" disabled={busy} aria-label={(data?.favorites||[]).includes(a.id)?"Remove favorite":"Add favorite"}
        onClick={()=>void perform("favorite",{id:a.id})}>
        <Heart size={19} fill={(data?.favorites||[]).includes(a.id)?"currentColor":"none"}/></button>
      </div>
    </article>)}</div>
   {visible.length>showCount&&<button className="atlas-load-more" onClick={()=>setShowCount(n=>n+24)}>Show more adventures</button>}
  </div>
  {selected&&<div className="atlas-sheet-backdrop" onClick={closeActivity}>
   <section className="atlas-activity-sheet" role="dialog" aria-modal="true" aria-label={"Activity notes for "+selected.title} onClick={e=>e.stopPropagation()}>
    <button className="atlas-sheet-close" onClick={closeActivity} aria-label="Close notes"><X size={19}/></button>
    <span className="atlas-item-type">{selected.category}</span><h2>{selected.title}</h2><p>{selected.description}</p>
    <div className="atlas-notes-pair">{(["Danny","Mia"] as const).map(person=><div key={person} className="atlas-person-note">
     <strong>{person}'s notes {data?.viewer===person?"· Yours":""}</strong>
     {data?.viewer===person?<textarea value={notesDraft} onChange={e=>setNotesDraft(e.target.value)} maxLength={10000} rows={5} aria-label="Your activity notes"/>:
      <p>{data?.notes?.[String(selected.id)]?.[person]||"No notes here yet."}</p>}
    </div>)}</div>
    <button className="atlas-submit" disabled={busy} onClick={()=>void perform("note",{id:selected.id,text:notesDraft})}>Save my notes ♡</button>
   </section></div>}
 </>;
 if(tab==="journal"){
 const entries=(data?.journal||[]).filter(entry=>(journalFilter==="all"||String(entry.type||"Memory")===journalFilter)&&[entry.title,entry.text,entry.who,entry.mood].some(value=>String(value||"").toLowerCase().includes(journalSearch.trim().toLowerCase())));
 return <>
  <div className="atlas-feature-panel">
   <div className="atlas-feature-heading"><BookOpen/><div><h2>Our journal</h2><p>Letters, moments, reflections, questions—kept in one place.</p></div></div>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"journal",{type:journalType})}>
    <div className="atlas-form-row">
     <label>Kind of page<select value={journalType} onChange={e=>setJournalType(e.target.value)}>
      {["Memory","Letter","Reflection","Poem","Question","Gratitude","Interpretation"].map(t=><option key={t}>{t}</option>)}
     </select></label>
     <label>Mood <input name="mood" maxLength={60} placeholder="Thoughtful, grateful…"/></label>
    </div>
    <label>Title<input name="title" maxLength={120} placeholder="A moment worth keeping"/></label>
    <label>Your words<textarea name="text" rows={5} maxLength={5000} required placeholder="What shall we remember?"/></label>
    <button className="atlas-submit" disabled={busy}>Save this page <Heart size={16}/></button>
   </form>
  </div>
  <div className="atlas-section-title"><h2>Our pages</h2><span>{entries.length} of {(data?.journal||[]).length} entries</span></div>
  <div className="atlas-filterbar"><label className="atlas-search"><Search size={17}/><input aria-label="Search journal" placeholder="Find a memory, thought or letter…" value={journalSearch} onChange={e=>setJournalSearch(e.target.value)}/></label><select aria-label="Filter journal kind" value={journalFilter} onChange={e=>setJournalFilter(e.target.value)}><option value="all">Every kind</option>{["Memory","Letter","Reflection","Poem","Question","Gratitude","Interpretation"].map(t=><option key={t}>{t}</option>)}</select></div>
  <div className="atlas-entry-stack">{entries.map(entry=><article className="atlas-story-card" key={entry.id}>
   <span className="atlas-item-type">{String(entry.type||"Memory")}</span>
   <small>{entry.who} · {formatDate(entry.at)}{entry.mood?" · "+entry.mood:""}</small>
   <h3>{entry.title||"An untitled thought"}</h3>
   <p className="atlas-story-text">{entry.text}</p>
   {(entry.comments||[]).map((c:AtlasEntry)=><p key={c.id} className="atlas-story-comment"><strong>{c.who}</strong> {c.text}</p>)}
   {replyBox(entry,"journal-comment")}
  </article>)}</div>
  {!entries.length&&<p className="atlas-empty">{(data?.journal||[]).length?"No pages match this search.":"Our first page is waiting to be written."}</p>}
 </>; }
 if(tab==="weather")return <>
  <div className="atlas-feature-panel">
   <div className="atlas-feature-heading"><CloudSun/><div><h2>Our emotional weather</h2><p>Two different skies, understood without assumptions.</p></div></div>
   <div className="atlas-weather-grid">{(["Danny","Mia"] as const).map(person=>{
    const weather=activeWeather(person);
    return <div className="atlas-weather-card" key={person} style={{borderColor:weather?.color||"#e7dbe0"}}>
     <strong>{person}'s sky</strong>
     <div className="atlas-weather-emoji">{weather?.emoji||"☁️"}</div>
     <h3>{weather?.label||"Not currently shared"}</h3>
     <p>{weather?.note||"No explanation required."}</p>
     {weather&&<small>Updated {formatDate(weather.at)}{weather.expiresAt?" · temporary":""}</small>}
    </div>;
   })}</div>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"weather",{emoji:moodEmoji})}>
    <h3>Share your own weather</h3>
    <div className="atlas-mood-options">{["☀️","🌤️","☁️","🌧️","🌈","🌙","✨","❤️","🥹","🥰","🤔","😴","😤","🫶"].map(emoji=>
     <button type="button" key={emoji} className={emoji===moodEmoji?"chosen":""} onClick={()=>setMoodEmoji(emoji)}>{emoji}</button>)}</div>
    <div className="atlas-mood-words"><label>Or write your own emoji or expression
     <input value={moodEmoji} onChange={e=>setMoodEmoji(e.target.value)} maxLength={16} aria-label="Your own emoji or Chinese expression" placeholder="✨ / 想你 / 抱抱"/>
    </label><div>{["想你","抱抱","撒娇","开心","心动"].map(word=><button key={word} type="button" onClick={()=>setMoodEmoji(word)}>{word}</button>)}</div></div>
    <div className="atlas-form-row"><label>Color<input name="color" type="color" defaultValue="#b8c8bd" required/></label>
     <label>Keep this weather for<select name="duration"><option value="until">Until I change it</option><option value="2">2 hours</option><option value="8">8 hours</option><option value="24">24 hours</option></select></label>
    </div>
    <label>Feeling<input name="label" maxLength={60} placeholder="Quietly hopeful"/></label>
    <label>A few words (optional)<textarea name="note" rows={3} maxLength={500} placeholder="Something about your sky today…"/></label>
    <button disabled={busy} className="atlas-submit">Share my weather <Heart size={16}/></button>
   </form>
  </div>
 </>;
 if(tab==="capsules")return <>
  <div className="atlas-feature-panel">
   <div className="atlas-feature-heading"><Camera/><div><h2>Letters to our future selves</h2><p>Keep a thought sealed until its day arrives.</p></div></div>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"capsule")}>
    <div className="atlas-form-row"><label>How to open<select name="mode"><option value="together">Open together</option><option value="surprise">A surprise for the other</option></select></label>
      <label>Open on<input name="openAt" type="datetime-local" required/></label></div>
    <label>Title<input name="title" required maxLength={120} placeholder="A gift to the future"/></label>
    <label>Your message<textarea name="message" rows={5} required maxLength={4000} placeholder="Something worth rediscovering…"/></label>
    <label>Optional photo<input name="photoUpload" type="file" accept="image/*"/></label>
    <small className="atlas-field-help">Photo uploads are compressed before sealing. Unopened contents stay hidden in the app.</small>
    <button disabled={busy} className="atlas-submit">Seal this time capsule <Heart size={16}/></button>
   </form>
  </div>
  <div className="atlas-section-title"><h2>Our time capsules</h2><span>{(data?.capsules||[]).length} capsules</span></div>
  <div className="atlas-entry-stack">{(data?.capsules||[]).map(item=><article className="atlas-story-card" key={item.id}>
    <span className="atlas-item-type">{item.sealed?"Sealed until "+formatDate(item.openAt):"Open and ready"}</span>
    <small>{item.who} · {String(item.mode)==="surprise"?"A surprise for "+item.recipient:"Open together"}</small>
    <h3>{item.sealed?"A little secret for later":item.title}</h3>
    {!item.sealed&&<><p className="atlas-story-text">{item.message}</p>
      {typeof item.photo==="string"&&/^https:\/\//.test(item.photo)&&<img className="atlas-capsule-image" src={item.photo} alt="Opened time capsule photograph"/>}</>}
    {item.sealed&&<p>We'll discover its contents when the time arrives.</p>}
   </article>)}</div>
  {!(data?.capsules||[]).length&&<p className="atlas-empty">The future has room for our first letter.</p>}
 </>;
 if(tab==="memories"){
  const photos=(data?.capsules||[]).filter(c=>!c.sealed && typeof c.photo==="string" && /^https:\/\//.test(c.photo));
  const memories=(data?.journal||[]).filter(c=>c.type==="Memory");
  const journey=[...memories.map(m=>({id:"journal-"+m.id,at:m.at,who:m.who,title:String(m.title||"A little memory"),kind:"Memory",text:String(m.text||"")})),...(data?.capsules||[]).filter(c=>!c.sealed).map(c=>({id:"capsule-"+c.id,at:String(c.openAt||c.at),who:c.who,title:String(c.title||"A time capsule"),kind:"Opened capsule",text:String(c.message||"")}))].sort((a,b)=>(Date.parse(b.at)||0)-(Date.parse(a.at)||0));
  return <div className="atlas-feature-panel">
    <div className="atlas-feature-heading"><Images/><div><h2>Our memory gallery</h2><p>Already-opened photographs and our written memories.</p></div></div>
    <button type="button" className="atlas-load-more" onClick={exportMemories}>Export opened memories as JSON</button>
    <p className="atlas-field-help">The export includes visible memories only. Keep the file private. Signed photo links aren't included because they expire.</p>
    <div className="atlas-memory-grid">{photos.map(c=><article key={c.id} className="atlas-memory-tile">
     <img src={String(c.photo)} alt={"A memory: "+c.title}/><div><strong>{c.title}</strong><small>{formatDate(c.at)}</small></div>
    </article>)}</div>
    <div className="atlas-section-title"><h2>Our journey through time</h2><span>{journey.length} moments</span></div>
    <div style={{borderLeft:"2px solid var(--atlas-accent,#c99477)",margin:"12px 0 24px 8px",paddingLeft:16,display:"grid",gap:14}}>
     {journey.map(m=><details key={m.id} className="atlas-story-card" style={{position:"relative"}}><span aria-hidden="true" style={{position:"absolute",left:-23,top:23,width:12,height:12,borderRadius:"50%",background:"var(--atlas-accent,#c99477)"}}/><summary style={{cursor:"pointer",lineHeight:1.5}}><small>{formatDate(m.at)} · {m.who} · {m.kind}</small><br/><strong>{m.title}</strong></summary><p className="atlas-story-text" style={{marginTop:12}}>{m.text}</p></details>)}
     {!journey.length&&<p className="atlas-empty">The next chapter is yours to write.</p>}
    </div>
    <div className="atlas-section-title"><h2>Memories in words</h2><span>{memories.length}</span></div>
    <div className="atlas-entry-stack">{memories.map(m=><article className="atlas-story-card" key={m.id}>
      <small>{m.who} · {formatDate(m.at)}</small><h3>{m.title||"A little memory"}</h3><p className="atlas-story-text">{m.text}</p>
    </article>)}</div>
    {!photos.length&&!memories.length&&<p className="atlas-empty">Our shared memories will appear here as we create them.</p>}
  </div>;
 }
 if(tab==="ideas")return <div className="atlas-feature-panel">
  <div className="atlas-feature-heading"><Lightbulb/><div><h2>Our next possibilities</h2><p>Each new adventure becomes part of our shared wheel.</p></div></div>
  <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"topic")}>
    <h3>Add an activity to our wheel</h3>
    <label>Name<input name="title" maxLength={100} required placeholder="A tiny adventure…"/></label>
    <label>Category<select name="category"><option>Our inventions</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    <label>What shall we do?<textarea name="description" maxLength={1500} rows={3} required/></label>
    <button className="atlas-submit" disabled={busy}>Add to our shared wheel <Plus size={17}/></button>
  </form>
  <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"idea")}>
    <h3>Save an idea</h3>
    <label>Title<input name="title" required maxLength={100}/></label>
    <label>Our idea<textarea name="text" rows={3} maxLength={3000}/></label>
    <button disabled={busy} className="atlas-submit">Keep this idea <Heart size={16}/></button>
  </form>
  <div className="atlas-section-title"><h2>Our collected ideas</h2><span>{(data?.ideas||[]).length}</span></div>
  <div className="atlas-entry-stack">{(data?.ideas||[]).map(i=><article className="atlas-story-card" key={i.id}>
    <small>{i.who} · {formatDate(i.at)}</small><h3>{i.title}</h3><p className="atlas-story-text">{i.text}</p>
  </article>)}</div>
 </div>;
 if(tab==="understanding")return <div className="atlas-feature-panel">
  <div className="atlas-feature-heading"><Heart/><div><h2>Understanding studio</h2><p>Space for your different perspectives and thoughtful questions.</p></div></div>
  <div className="atlas-segmented">
   {([{id:"mirror",name:"Mirror"},{id:"clarity",name:"Clarity Bridge"},{id:"assumptions",name:"Assumptions"}] as const).map(p=>
   <button key={p.id} className={understandingTab===p.id?"chosen":""} onClick={()=>setUnderstandingTab(p.id)}>{p.name}</button>)}
  </div>
  {understandingTab==="mirror"&&<>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"mirror")}>
    <h3>Interpretation Mirror</h3><p>Share what you expressed, then learn how it was understood.</p>
    <label>My expression<textarea name="expression" maxLength={2000} required rows={3}/></label>
    <button disabled={busy} className="atlas-submit">Open a mirror <Heart size={16}/></button>
   </form>
   <div className="atlas-entry-stack">{(data?.mirrors||[]).map(entry=><article className="atlas-story-card" key={entry.id}>
    <small>{entry.who} · {formatDate(entry.at)}</small><h3>{entry.expression}</h3>
    {(["interpretation","intention","reflection"] as const).map(kind=>{
     const answer=entry[kind];
     const canReply=!answer&&(kind==="interpretation"?entry.who!==data?.viewer:kind==="intention"?entry.who===data?.viewer:!!(entry.interpretation&&entry.intention));
     return <div className="atlas-understanding-answer" key={kind}>
      <strong>{kind.charAt(0).toUpperCase()+kind.slice(1)}</strong>
      {answer?<p>{answer.who}: {answer.text}</p>:canReply?replyBox(entry,"mirror-answer",kind):<p>Awaiting the next perspective.</p>}
     </div>;
    })}
   </article>)}</div>
  </>}
  {understandingTab==="clarity"&&<>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"clarity")}>
    <h3>Clarity Bridge</h3><p>Ask a question without requiring an immediate answer.</p>
    <label>What would you like to clarify?<textarea name="message" required maxLength={2000} rows={3}/></label>
    <button className="atlas-submit" disabled={busy}>Share the question <Heart size={16}/></button>
   </form>
   <div className="atlas-entry-stack">{(data?.clarity||[]).map(entry=><article className="atlas-story-card" key={entry.id}>
    <small>{entry.who} · {formatDate(entry.at)}</small><p className="atlas-story-text">{entry.message}</p>
    {(entry.replies||[]).map((r:AtlasEntry)=><p className="atlas-story-comment" key={r.id}><strong>{r.who}</strong> {r.message}</p>)}
    {replyBox(entry,"clarity-reply")}
   </article>)}</div>
  </>}
  {understandingTab==="assumptions"&&<>
   <form className="atlas-entry-form" onSubmit={e=>void handleForm(e,"assumption")}>
    <h3>Assumption Detector</h3>
    <label>What did you observe?<textarea name="observation" maxLength={1200} required rows={2}/></label>
    <label>How did you interpret it?<textarea name="interpretation" maxLength={1200} required rows={2}/></label>
    <label>Other possibilities<textarea name="alternatives" maxLength={1200} rows={2}/></label>
    <label>What remains unknown?<textarea name="unknowns" maxLength={1200} rows={2}/></label>
    <label>A question worth asking<textarea name="question" maxLength={1200} rows={2}/></label>
    <label>Intensity (1–10)<input type="number" name="intensity" defaultValue="5" min="1" max="10"/></label>
    <button disabled={busy} className="atlas-submit">Save a reflection <Heart size={16}/></button>
   </form>
   <div className="atlas-entry-stack">{(data?.assumptions||[]).map(a=><article className="atlas-story-card" key={a.id}>
    <small>{a.who} · {formatDate(a.at)} · Intensity {a.intensity}/10</small>
    <h3>{a.observation}</h3><p className="atlas-story-text">{a.interpretation}</p>
    {a.alternatives&&<p><strong>Another possibility:</strong> {a.alternatives}</p>}
    {a.unknowns&&<p><strong>Still unknown:</strong> {a.unknowns}</p>}
    {a.question&&<p><strong>Our question:</strong> {a.question}</p>}
   </article>)}</div>
  </>}
 </div>;
 return null;
 };
 const current=sections.find(x=>x.id===tab)||sections[0];
 return <div className="atlas-modern-app">
  <SharedThemeSync/>
  <PresencePulse spaceId={spaceId} quiet/>
  <header className="atlas-modern-header">
   <Link href="/home" className="atlas-modern-back" aria-label="Back to our home"><ArrowLeft size={19}/></Link>
   <div className="atlas-modern-brand"><strong>Our Little Atlas ✧</strong><small>OUR SHARED WORLD</small></div>
   <div className="atlas-modern-header-tools">
    <Link href={"/atlas/writing#activity"} aria-label="Notifications"><Bell size={19}/></Link>
    <Link href="/appearance" aria-label="Choose our colors"><Settings2 size={19}/></Link>
   </div>
  </header>
  <div className="atlas-modern-hero"><div className="atlas-modern-overline"><Sparkles size={14}/> A PLACE FOR OUR WORLDS</div><h1>{current.name}<span> ♡</span></h1><p>{current.hint} · From Jerusalem to Shenzhen, and everywhere our minds go.</p></div>
  <nav className="atlas-modern-tabs" aria-label="All Atlas features">
   <Link href="/atlas/cartography"><Heart size={17}/>The Cartography of Us</Link>
   {sections.map(({id,name,icon:Icon})=><Link key={id} className={id===tab?"selected":""} href={"/atlas?tab="+id}>
    <Icon size={17}/>{name}</Link>)}
  </nav>
  <main className="atlas-modern-main">
   {message&&<div className="atlas-alert" role="status">{message}<button onClick={()=>setMessage("")} aria-label="Dismiss notice"><X size={15}/></button></div>}
   {loading&&!data?<div className="atlas-loading"><Orbit size={26}/> Opening our shared world…</div>:inner()}
   <div className="atlas-modern-footnote">Made for two curious minds · Every saved change belongs to our shared Atlas.</div>
  </main>
  <nav className="atlas-modern-bottom" aria-label="App navigation">
   <Link href="/home"><Map size={19}/>Home</Link>
   <Link href="/wheel"><Orbit size={19}/>Wheel</Link>
   <Link className="selected" href="/atlas"><Compass size={19}/>Atlas</Link>
   <Link href="/atlas/writing"><Feather size={19}/>Writing</Link>
   <Link href="/appearance"><Palette size={19}/>Settings</Link>
  </nav>
 </div>;
}
