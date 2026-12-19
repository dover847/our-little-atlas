import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, BookOpen, CalendarHeart, CloudSun, Compass, Heart, Images, Leaf, Map, Menu, NotebookPen, Settings2, Camera, ChevronRight, Orbit } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PresencePulse } from "@/components/presence-pulse";
import { SharedThemeSync } from "@/components/shared-theme-sync";
import { SharedProfileMini } from "@/components/shared-profile-mini";
import {LivingAtlasNav} from "@/components/living-atlas-nav";
import "./home.css";

export const dynamic = "force-dynamic";

const tiles = [
  { title: "Shared Writing", icon: NotebookPen, tab: "notes", color: "rose" },
  { title: "Emotional Weather", icon: CloudSun, tab: "weather", color: "lilac" },
  { title: "Activity Spinner", icon: Orbit, tab: "wheel", color: "peach" },
  { title: "Our Plans", icon: CalendarHeart, tab: "ideas", color: "butter" },
  { title: "Photo Time Capsule", icon: Camera, tab: "capsules", color: "mint" },
  { title: "Growth & Insights", icon: Leaf, tab: "understanding", color: "sage" },
  { title: "Memory Gallery", icon: Images, tab: "memories", color: "blue" },
  { title: "Our Adventures", icon: Compass, tab: "library", color: "violet" },
] as const;


const littleDiscoveries = [
  { title: "A photograph of your day", zh: "今天的一张照片", prompt: "Find one ordinary detail worth sharing. Tell each other why you noticed it.", cn: "各自找一个值得分享的日常细节，告诉对方为什么注意到了它。", href: "/atlas?tab=journal", action: "Open our journal" },
  { title: "Two songs, one evening", zh: "两首歌，一个夜晚", prompt: "Choose a song for each other and listen when you have a quiet moment.", cn: "各自为对方选一首歌，有空时一起听。", href: "/atlas?tab=ideas", action: "Save a listening idea" },
  { title: "An unexpected question", zh: "一个意想不到的问题", prompt: "Ask each other something you have never thought to ask before.", cn: "问对方一个以前从未想过要问的问题。", href: "/atlas/writing", action: "Open shared writing" },
  { title: "A tiny adventure", zh: "一场小小的冒险", prompt: "Let the wheel choose something new to try together, whenever it suits you both.", cn: "让转盘选出一件新鲜事，在彼此方便的时候一起尝试。", href: "/wheel", action: "Spin the wheel" },
  { title: "A future postcard", zh: "寄给未来的明信片", prompt: "Write a few words to your future selves about something you want to remember.", cn: "给未来的自己写几句话，记录一件想记住的事。", href: "/atlas?tab=capsules", action: "Open time capsules" },
  { title: "A little discovery", zh: "一个小发现", prompt: "Teach each other one curious thing you learned recently.", cn: "彼此分享最近学到的一件有趣的事。", href: "/atlas/writing", action: "Share a discovery" },
  { title: "An imaginary afternoon", zh: "想象中的一个下午", prompt: "If you could spend an afternoon in the same place, what would you explore?", cn: "如果能在同一个地方度过一个下午，你们想去探索什么？", href: "/atlas?tab=ideas", action: "Collect our ideas" },
  { title: "A familiar moment, seen anew", zh: "重新看见熟悉的瞬间", prompt: "Recall a small shared moment that means more to you now than it did at the time.", cn: "回想一个共同经历的小瞬间，如今它是否有了新的意义？", href: "/atlas?tab=journal", action: "Write a memory" },
  { title: "A recipe across distance", zh: "跨越距离的食谱", prompt: "Pick a dish you could both make or taste this week. Compare your versions.", cn: "选一道这周都可以尝试制作或品尝的菜，分享各自的版本。", href: "/atlas?tab=ideas", action: "Plan something together" },
  { title: "A color for today", zh: "今天的颜色", prompt: "Choose a color that captures how your day feels. No explanation needed unless you want to give one.", cn: "选一种能代表今天心情的颜色，愿意的话也可以说说原因。", href: "/atlas?tab=weather", action: "Share our weather" },
  { title: "Trade a tiny curiosity", zh: "交换一个小小的好奇心", prompt: "Each pick a topic you know almost nothing about and investigate the other's choice.", cn: "各自选一个几乎不了解的话题，再去探索对方选的话题。", href: "/atlas?tab=ideas", action: "Keep our discoveries" },
  { title: "Celebrate an ordinary milestone", zh: "庆祝一个平凡的里程碑", prompt: "Look back at something small that has grown between you. Record it if you feel like it.", cn: "回顾彼此之间逐渐成长的一件小事，愿意的话就把它记录下来。", href: "/atlas?tab=journal", action: "Keep a milestone" },
  { title: "A five-minute creative detour", zh: "五分钟的创意之旅", prompt: "Invent the first two lines of a story together, then take turns adding a line.", cn: "一起写下故事的开头两句，然后轮流续写一句。", href: "/atlas/writing", action: "Write together" },
  { title: "A place to discover", zh: "一个想探索的地方", prompt: "Pick a place neither of you has visited. Exchange one thing that makes you curious about it.", cn: "选一个两人都没去过的地方，分享各自最感兴趣的一点。", href: "/atlas?tab=ideas", action: "Add to our plans" },
] as const;

export default async function AtlasHome() {
  const client = await createClient();
  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) redirect("/sign-in");
  const { data: membership, error: memberError } = await client
    .from("space_memberships").select("space_id")
    .eq("user_id", user.id).limit(1).maybeSingle();
  if (memberError || !membership) redirect("/space");
  const spaceId = membership.space_id as string;
  // Use a common UTC day so members in different time zones see the same suggestion.
  const discovery = littleDiscoveries[Math.floor(Date.now() / 86400000) % littleDiscoveries.length];
  const [writing, events] = await Promise.all([
    client.from("writing_entries")
      .select("id,title,kind,updated_at")
      .eq("space_id", spaceId).eq("visibility", "shared")
      .order("updated_at", { ascending: false }).limit(1),
    client.from("atlas_legacy_activity")
      .select("id,category,created_at")
      .eq("space_id", spaceId).order("created_at", { ascending: false }).limit(1),
  ]);
  const latestEntry = writing.error ? null : writing.data?.[0];
  const latestEvent = events.error ? null : events.data?.[0];
  const showingWriting = !!latestEntry && (!latestEvent ||
    Date.parse(latestEntry.updated_at) >= Date.parse(latestEvent.created_at));
  const recentTitle = showingWriting
    ? (latestEntry?.title?.trim() || "A page in our shared writing")
    : latestEvent ? latestEvent.category : "A little room for our next discovery";
  const recentDetail = showingWriting ? "From our shared writing" :
    latestEvent ? "A shared Atlas update" : "Your shared activities will appear here";
  const recentHref = showingWriting ? "/atlas/writing" : "/atlas";

  return (
    <div className="ala-shell">
      <SharedThemeSync/>
      <div className="ala-petals" aria-hidden="true"><span>✿</span><span>✿</span><span>✿</span></div>
      <header className="ala-header">
        <Link href="/atlas" className="ala-menu" aria-label="Open all Atlas features"><Menu size={21} /></Link>
        <div className="ala-brand"><span>Our Little Atlas</span><Compass size={19} aria-hidden="true" /></div>
        <div className="ala-header-tools"><Link href="/atlas/writing#activity" className="ala-bell" aria-label="Open notifications"><Bell size={20}/></Link><Link href="/appearance" className="ala-settings" aria-label="Customize color themes and backgrounds"><Settings2 size={20}/></Link></div>
      </header>
      <main>
        <section className="ala-journey" id="journey" aria-label="Our journey between Jerusalem and Shenzhen">
          <div className="ala-map">
            <img
              className="ala-world"
              src="/maps/jerusalem-shenzhen.svg"
              width={1024}
              height={480}
              alt=""
              decoding="async"
              fetchPriority="high"
            />
            <span className="ala-map-attribution">Map geography: Natural Earth</span>
            <div className="ala-city ala-city-left"><div className="ala-city-scene">✧</div><span>Jerusalem ♡</span></div>
            <div className="ala-city ala-city-right"><div className="ala-city-scene ala-shenzhen">✦</div><span>Shenzhen ♡</span></div>
            <div className="ala-note">A world of little discoveries <Heart size={11} fill="currentColor"/></div>
          </div>
          <div className="ala-map-caption">
            <span className="ala-globe">✧</span>
            <div><h1>Our Shared Journey <span>♡</span></h1><p>NOTES · FEELINGS · PLANS · IDEAS · ADVENTURES</p></div>
          </div>
        </section>

        <section className="ala-presence-card" aria-label="Our online status">
          <SharedProfileMini/>
          <div className="ala-status-copy"><strong>Our shared rhythm ♡</strong><PresencePulse spaceId={spaceId}/></div>
          <Link href="/atlas/writing#activity" className="ala-presence-more" aria-label="Open our shared writing and notifications"><ChevronRight size={20}/></Link>
        </section>

        <section className="ala-discovery" aria-labelledby="ala-discovery-title" style={{position:"relative",zIndex:2,margin:"14px 18px 8px",padding:"18px",border:"1px solid #eadcdd",borderRadius:20,background:"linear-gradient(135deg,#fffdf9,#f6eef3)",boxShadow:"0 5px 16px #b7a6a01a"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,color:"#76566e",fontSize:11,fontWeight:600,letterSpacing:".06em"}}><Compass size={16} aria-hidden="true"/> A LITTLE DISCOVERY TODAY · 今日小发现</div>
          <h2 id="ala-discovery-title" style={{fontSize:23,marginTop:9,color:"#5f475f"}}>{discovery.title}</h2>
          <p lang="zh-Hans" style={{fontSize:13,color:"#76566e",marginTop:4}}>{discovery.zh}</p>
          <p style={{fontSize:14,lineHeight:1.55,marginTop:10}}>{discovery.prompt}</p>
          <p lang="zh-Hans" style={{fontSize:13,lineHeight:1.6,color:"#635665",marginTop:6}}>{discovery.cn}</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:10,alignItems:"center",marginTop:14}}>
            <Link href={discovery.href} style={{display:"inline-flex",alignItems:"center",gap:5,minHeight:44,padding:"8px 13px",borderRadius:12,background:"#76566e",color:"#fff",fontSize:12,fontWeight:600}}>{discovery.action} <ChevronRight size={15}/></Link>
            <Link href="/atlas?tab=play" style={{display:"inline-flex",alignItems:"center",gap:5,minHeight:44,padding:"8px 10px",fontSize:12,color:"#76566e"}}><Orbit size={15}/> Play together</Link>
          </div>
          <p style={{fontSize:11,lineHeight:1.4,marginTop:8,color:"#70626e"}}>A new idea each day. No streaks, no deadlines. · 每日新灵感，自由参与。</p>
        </section>

        <section className="ala-features" aria-label="Our shared Atlas features">
          <div style={{marginBottom:12,borderRadius:12,overflow:"hidden"}}><LivingAtlasNav/></div>
          <Link href="/resonance" className="ala-recent-card" style={{marginBottom:12,minHeight:70}}><div className="ala-recent-symbol"><Heart size={25}/></div><div><strong>Live Resonance · 共鸣</strong><p>Send a little light across distance</p></div><ChevronRight size={17}/></Link>
          <Link href="/universe" className="ala-recent-card" style={{marginBottom:12,minHeight:76}}><div className="ala-recent-symbol"><Orbit size={27}/></div><div><strong>Living Universe · 联结宇宙</strong><p>Connection constellations · Two skies · Memory stars</p></div><ChevronRight size={17}/></Link>
          <Link href="/edition" className="ala-recent-card" style={{marginBottom:12,minHeight:70}}><div className="ala-recent-symbol"><BookOpen size={25}/></div><div><strong>The Correspondence · 书信</strong><p>Try our editorial test edition · 体验实验版</p></div><ChevronRight size={17}/></Link>
          <Link href="/atlas/cartography" className="ala-recent-card" style={{marginBottom:12,minHeight:70}}><div className="ala-recent-symbol"><Heart size={27}/></div><div><strong>Neural Garden · 心灵花园</strong><p>The Cartography of Us · Two independent perspectives</p></div><ChevronRight size={17}/></Link>
          <Link href="/atlas?tab=play" className="ala-recent-card" style={{marginBottom:12,minHeight:70}}><div className="ala-recent-symbol"><Orbit size={27}/></div><div><strong>Play Together · 一起玩</strong><p>16 little adventures for two curious minds</p></div><ChevronRight size={17}/></Link>
          <div className="ala-feature-grid">
            {tiles.map(({title,icon:Icon,tab,color})=>(
              <Link key={title} href={tab==="wheel"?"/wheel":"/atlas?tab=" + tab} className={"ala-tile ala-" + color}>
                <Icon size={26} strokeWidth={1.6} aria-hidden="true"/><span>{title}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="ala-mood">
          <div className="ala-moon" aria-hidden="true">☽</div>
          <div><h2>Our Current Mood ♡</h2><p>Two little weather systems, one shared sky.</p></div>
          <Link href="/atlas?tab=weather" className="ala-mood-button">See our weather <ChevronRight size={15}/></Link>
        </section>

        <section className="ala-recent">
          <div className="ala-section-header"><h2>Recently Together</h2><Link href="/atlas/writing">See all <ChevronRight size={15}/></Link></div>
          <Link className="ala-recent-card" href={recentHref}>
            <div className="ala-recent-symbol"><BookOpen size={26} strokeWidth={1.3}/></div>
            <div><strong>{recentTitle}</strong><p>{recentDetail}</p></div>
            <ChevronRight size={17}/>
          </Link>
        </section>
        <p className="ala-quote">“A little world for our big curiosity.” ♡</p>
        <div className="ala-personalize"><Link href="/appearance"><Settings2 size={15}/> Change colors and background for both of us</Link></div>
      </main>
      <nav className="ala-bottom" aria-label="Mobile app navigation">
        <Link className="ala-selected" href="/home"><span>⌂</span>Home</Link>
        <Link href="/atlas?tab=journal"><BookOpen size={20}/>Journal</Link>
        <Link href="#journey"><Map size={20}/>Map</Link>
        <Link href="/atlas?tab=memories"><Images size={20}/>Gallery</Link>
        <Link href="/wheel"><Orbit size={20}/>Wheel</Link>
        <Link href="/atlas/writing"><Menu size={20}/>More</Link>
      </nav>
    </div>
  );
}
