"use client";
import {useState} from "react";
import Link from "next/link";
import {motion,useReducedMotion} from "motion/react";
import {PresencePulse} from "@/components/presence-pulse";

const chapters=[
 {name:"Correspondence",zh:"书信",tag:"A shared notebook",tagZh:"共同笔记",title:"Words left for you",titleZh:"留给你的文字",description:"Some days a single sentence is enough. Other days, a whole page.",descriptionZh:"有时一句话就足够，有时需要写满一页。",links:[["Open shared writing","共同书写","/atlas/writing"],["Our journal","我们的日记","/atlas?tab=journal"],["Shared notes","共享笔记","/atlas?tab=notes"]]},
 {name:"Cartography",zh:"联结地图",tag:"A living study",tagZh:"持续探索",title:"Where we meet",titleZh:"我们相遇之处",description:"Two independent perspectives, each complete in its own right. Explore what grows between them.",descriptionZh:"两个独立而完整的视角，共同探索彼此之间不断生长的联结。",links:[["The Cartography of Us","我们的联结地图","/atlas/cartography"],["Emotional weather","情绪天气","/atlas?tab=weather"],["Growth & insights","成长与洞察","/atlas?tab=understanding"]]},
 {name:"Memories",zh:"记忆",tag:"A private archive",tagZh:"私人档案",title:"Small things kept",titleZh:"珍藏的小事",description:"A collection of ordinary moments that became extraordinary because they were shared.",descriptionZh:"那些因为共同经历而变得不平凡的日常瞬间。",links:[["Memory gallery","记忆相册","/atlas?tab=memories"],["Photo time capsule","照片时间胶囊","/atlas?tab=capsules"],["Our adventures","我们的冒险","/atlas?tab=library"]]},
] as const;
export function Edition({spaceId,recentTitle,recentDate}:{spaceId:string;recentTitle:string|null;recentDate:string|null}){
 const [active,setActive]=useState(0);
 const [language,setLanguage]=useState<"en"|"zh">("en");
 const reduce=useReducedMotion();
 const zh=language==="zh", c=chapters[active];
 const date=new Intl.DateTimeFormat(zh?"zh-CN":"en-GB",{day:"numeric",month:"long",timeZone:"UTC"}).format(new Date());
 return <main className="correspondence-edition" lang={zh?"zh-Hans":"en"}>
  <PresencePulse spaceId={spaceId} quiet/>
  <header className="ed-masthead"><Link href="/home" aria-label="Return to original Atlas home">{zh?"我们的小时光地图":"OUR LITTLE ATLAS"}</Link><span>/ VOL. 01</span></header>
  <div className="ed-content">
   <div className="ed-tools"><span>{zh?"实验版 · 01":"THE CORRESPONDENCE / TEST EDITION"}</span><div><button type="button" aria-pressed={!zh} onClick={()=>setLanguage("en")}>EN</button><button type="button" aria-pressed={zh} onClick={()=>setLanguage("zh")}>中文</button></div></div>
   <section className="ed-hero">
    <p className="ed-kicker">{date} / {zh?"未完的篇章":"AN OPEN EDITION"}</p>
    <h1>{zh?<>相近的<br/><i>艺术。</i></>:<>The art of<br/><i>being near.</i></>}</h1>
    <p className="ed-intro">{zh?"两种声音汇成的文集，为所有尚未写下的故事留出空间。":"A collection in two voices, with room for everything still unwritten."}</p>
   </section>
   <figure className="ed-engraving">
    <svg viewBox="0 0 340 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
     <defs><pattern id="ed-hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="currentColor" strokeWidth=".35" opacity=".28"/></pattern></defs>
     <rect width="340" height="160" fill="url(#ed-hatch)"/>
     {Array.from({length:20},(_,i)=><ellipse key={i} cx={170+Math.sin(i/5)*45} cy="80" rx={25+i*4} ry={12+i*2.4} transform={`rotate(${i*9} 170 80)`} fill="none" stroke="currentColor" strokeWidth=".6" opacity=".67"/>)}
     <circle cx="170" cy="80" r="3.4" fill="currentColor"/>
    </svg>
    <figcaption>{zh?"图 01 — 交汇":"FIG. 01 — CONVERGENCE"}</figcaption>
   </figure>
   <nav className="ed-chapters" aria-label={zh?"篇章":"Chapters"}>
    {chapters.map((chapter,i)=><button type="button" key={chapter.name} aria-pressed={active===i} onClick={()=>setActive(i)}><span>0{i+1}</span><strong>{zh?chapter.zh:chapter.name}</strong></button>)}
   </nav>
   <motion.section key={active} initial={reduce?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:reduce?0:.24}} className="ed-chapter">
    <p className="ed-kicker">{zh?c.tagZh:c.tag}</p>
    <h2>{zh?c.titleZh:c.title}</h2>
    <p className="ed-description">{zh?c.descriptionZh:c.description}</p>
    <div className="ed-links">{c.links.map(([label,cn,href])=><Link href={href} key={href}><span>{zh?cn:label}</span><span aria-hidden="true">↗</span></Link>)}</div>
   </motion.section>
   {recentTitle&&<section className="ed-recent"><p className="ed-kicker">{zh?"最近的共享文字":"LATEST SHARED WRITING"}</p><Link href="/atlas/writing">{recentTitle} <span aria-hidden="true">↗</span></Link>{recentDate&&<p className="ed-date">{new Intl.DateTimeFormat(zh?"zh-CN":"en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(recentDate))}</p>}</section>}
   <section className="ed-index"><p className="ed-kicker">{zh?"附录":"THE APPENDIX"}</p><h2>{zh?"更多篇章":"Beyond these pages"}</h2>
    <div className="ed-links">{[["Activity wheel","活动转盘","/wheel"],["Our plans","我们的计划","/atlas?tab=ideas"],["Play together","一起玩","/atlas?tab=play"],["Notifications","通知","/atlas/writing#activity"],["All Atlas features","全部功能","/atlas"],["Appearance","外观设置","/appearance"]].map(([label,cn,href])=><Link key={href} href={href}><span>{zh?cn:label}</span><span aria-hidden="true">↗</span></Link>)}</div>
   </section>
   <footer className="ed-footer"><span>{zh?"两个声音 · 一部文集":"TWO VOICES · ONE COLLECTION"}</span><Link href="/home">{zh?"返回原版首页":"Return to original home"} ↗</Link></footer>
  </div>
 </main>;
}
