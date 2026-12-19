"use client";
import {useEffect,useRef,useState} from "react";
import {useReducedMotion} from "motion/react";

const streams=[
 "goodwill   ·   善意   ·   a world between   ·   共同天空   ·   freedom   ·   自由   ·   ",
 "two independent worlds   ·   相遇   ·   shared sky   ·   记忆   ·   closeness   ·   ",
 "becoming   ·   成长   ·   quiet moments   ·   靠近   ·   discovery   ·   探索   ·   ",
 "room for everything unwritten   ·   联结   ·   memory   ·   温情   ·   ",
];
type Glyph={text:string;x:number;y:number;size:number;ink:string;phase:number;alpha:number;dissolve:number;particles:Dot[];px:number;py:number;angle:number;stretch:number};
type Dot={x:number;y:number;vx:number;vy:number;ox:number;oy:number;r:number};
type Wave={x:number;y:number;at:number;strength:number};
type Wake={x:number;y:number;at:number};
type Touch={id:number;x:number;y:number;start:number;lastWave:number;lastX:number;lastY:number};

export function EntranceAtmosphere(){
 const [paused,setPaused]=useState(false);
 const reduced=useReducedMotion();
 const moving=!paused&&!reduced;
 const canvasRef=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=canvasRef.current;if(!canvas)return;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const mask=document.createElement("canvas");
  const m=mask.getContext("2d",{willReadFrequently:true});if(!m)return;
  let width=0,height=0,frame=0,last=0,disposed=false;
  let glyphs:Glyph[]=[],waves:Wave[]=[],wake:Wake[]=[],touch:Touch|null=null;
  const samples=new Map<string,{x:number;y:number}[]>();
  const inks=["#e7c58d","#a5d7ce","#d3dfd1","#d6aa8b"];
  const font=(size:number)=>"italic "+size+"px Georgia, 'Songti SC', 'Noto Serif CJK SC', serif";
  function sample(text:string,size:number){
   const key=text+":"+size;
   const cached=samples.get(key);if(cached)return cached;
   if(!m)return [];
   const n=Math.ceil(size*2.3);mask.width=n;mask.height=n;
   m.font=font(size);m.textAlign="center";m.textBaseline="middle";m.fillStyle="#fff";m.fillText(text,n/2,n/2);
   const pixels=m.getImageData(0,0,n,n).data;
   const dots:{x:number;y:number}[]=[];const step=Math.max(3,Math.floor(size/12));
   for(let y=0;y<n;y+=step)for(let x=0;x<n;x+=step)if(pixels[(y*n+x)*4+3]>105)dots.push({x:x-n/2,y:y-n/2});
   const result=dots.length>48?dots.filter((_,i)=>i%Math.ceil(dots.length/48)===0):dots;
   samples.set(key,result);return result;
  }
  function rebuild(){
   if(!canvas||!ctx)return;
   const box=canvas.getBoundingClientRect();width=Math.round(box.width);height=Math.round(box.height);
   if(width<1||height<1)return;
   const dpr=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2300000/(width*height)));
   canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
   glyphs=[];waves=[];wake=[];touch=null;samples.clear();
   const base=Math.max(26,Math.min(57,Math.round(width*.092)));
   const pitch=Math.max(69,Math.round(base*1.85));
   const rows=Math.min(30,Math.ceil(height/pitch)+1);
   for(let row=0;row<rows;row++){
    const size=base+(row%3-1)*5;ctx.font=font(size);
    const phrase=streams[row%streams.length];
    let x=-size*(1+row%4),i=0;
    while(x<width+size&&glyphs.length<1000){
     const ch=Array.from(phrase)[i%Array.from(phrase).length],advance=Math.max(size*.19,ctx.measureText(ch).width)+size*.012;
     if(ch!==" ")glyphs.push({text:ch,x:x+advance/2,y:47+row*pitch,size,ink:inks[row%inks.length],phase:row*.68,alpha:row%3===0?.60:.43,dissolve:0,particles:[],px:x+advance/2,py:47+row*pitch,angle:0,stretch:1});
     x+=advance;i++;
    }
   }
   paint(0,1);if(moving)start();
  }
  function addWave(x:number,y:number,now:number,strength:number){waves.push({x,y,at:now,strength});if(waves.length>16)waves.shift()}
  function paint(now:number,dt:number){
   if(!ctx||width<1||height<1)return;
   const time=now/1000;
   ctx.clearRect(0,0,width,height);
   const glow=ctx.createLinearGradient(0,0,width,height);
   glow.addColorStop(0,"#ad94572b");glow.addColorStop(.48,"#4a918b12");glow.addColorStop(1,"#9ba77c20");
   ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
   waves=waves.filter(w=>now-w.at<2300);wake=wake.filter(w=>now-w.at<850);
   // All lines and glyphs are driven by the same spatial wave field.
   function flow(x:number,y:number){
    const a=x*.014+y*.009-time*.85;
    let dx=10*Math.cos(a*.72),dy=12*Math.sin(a)+6*Math.sin(x*.008-y*.012+time*.55),tilt=.14*Math.cos(a);
    for(const w of waves){
     const age=(now-w.at)/1000,d=Math.hypot(x-w.x,y-w.y),front=d-age*310;
     const envelope=Math.exp(-Math.pow(front/82,2))*Math.exp(-age*.65)*w.strength;
     const wave=Math.sin(front*.047)*envelope;
     const safe=Math.max(1,d);dx+=(x-w.x)/safe*wave*33;dy+=(y-w.y)/safe*wave*36;tilt+=wave*.28;
    }
    if(touch){
     const dxp=x-touch.x,dyp=y-touch.y,dist=Math.hypot(dxp,dyp),pull=Math.max(0,1-dist/150);
     dx+=dxp*pull*.24;dy+=dyp*pull*.24;
    }
    return {x:x+dx,y:y+dy,angle:tilt};
   }
   // Fine current lines unite the rows into a single surface.
   ctx.lineWidth=.8;
   for(let y=25;y<height;y+=Math.max(48,Math.min(90,width*.16))){
    ctx.beginPath();for(let x=-20;x<=width+20;x+=16){const f=flow(x,y);if(x===-20)ctx.moveTo(f.x,f.y);else ctx.lineTo(f.x,f.y)}
    ctx.strokeStyle="#c3cdb62b";ctx.stroke();
   }
   // Travelling rings visibly carry the disturbance through the whole field.
   for(const wave of waves){
    const age=(now-wave.at)/1000,r=age*310;if(r<1)continue;
    ctx.beginPath();ctx.arc(wave.x,wave.y,r,0,Math.PI*2);ctx.strokeStyle="rgba(222,197,150,"+Math.max(0,.38*wave.strength*(1-age/2.3))+")";ctx.lineWidth=1.3;ctx.stroke();
   }
   if(wake.length>1){
    ctx.lineCap="round";
    for(let i=1;i<wake.length;i++){
     const a=wake[i-1],b=wake[i],opacity=Math.max(0,1-(now-b.at)/850);
     ctx.strokeStyle="rgba(221,212,171,"+opacity*.52+")";ctx.lineWidth=2+opacity*3;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
   }
   ctx.textAlign="center";ctx.textBaseline="middle";
   for(const g of glyphs){
    const f=flow(g.x,g.y);g.px=f.x;g.py=f.y;g.angle=f.angle;g.stretch=1+Math.min(.24,Math.abs(f.angle)*.4);
    const distance=touch?Math.hypot(g.px-touch.x,g.py-touch.y):Infinity;
    const dissolving=!!touch&&now-touch.start>400&&distance<118;
    const target=dissolving?Math.max(.72,1-distance/180):0;
    g.dissolve+=(target-g.dissolve)*Math.min(1,dt*.085);
    if(g.dissolve>.06&&!g.particles.length){
     g.particles=sample(g.text,g.size).map((p,i)=>({ox:p.x,oy:p.y,x:g.px+p.x,y:g.py+p.y,vx:Math.cos(i*2.39996)*3,vy:Math.sin(i*2.39996)*3,r:i%5===0?1.65:1.1}));
    }
    if(g.dissolve<.012&&!dissolving){g.dissolve=0;g.particles=[]}
    if(g.dissolve<.995){
     ctx.save();ctx.translate(g.px,g.py);ctx.rotate(g.angle);ctx.scale(g.stretch,1);ctx.font=font(g.size);ctx.fillStyle=g.ink;ctx.globalAlpha=g.alpha*(1-g.dissolve);ctx.fillText(g.text,0,0);ctx.restore();
    }
    if(g.particles.length){
     const c=Math.cos(g.angle),s=Math.sin(g.angle);
     for(const p of g.particles){
      const hx=g.px+p.ox*c-p.oy*s,hy=g.py+p.ox*s+p.oy*c;
      let ax=(hx-p.x)*.035,ay=(hy-p.y)*.035;
      if(dissolving&&touch){
       const dx=touch.x-p.x,dy=touch.y-p.y,d=Math.max(9,Math.hypot(dx,dy));
       const force=Math.max(0,1-d/190)*1.65;
       // Attraction and a perpendicular current form a small luminous vortex.
       ax+=dx/d*force-dy/d*force*.9;ay+=dy/d*force+dx/d*force*.9;
      }
      p.vx=(p.vx+ax*dt)*Math.pow(.83,dt);p.vy=(p.vy+ay*dt)*Math.pow(.83,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;
      ctx.globalAlpha=g.dissolve*.93;ctx.fillStyle=p.r>1.5?"#fff0bc":g.ink;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
     }
     ctx.globalAlpha=1;
    }
   }
   if(touch&&now-touch.start>400){
    ctx.beginPath();ctx.arc(touch.x,touch.y,22+Math.sin(time*3)*3,0,Math.PI*2);ctx.strokeStyle="#efcf8f99";ctx.lineWidth=1.2;ctx.stroke();
   }
  }
  function tick(now:number){frame=0;if(disposed||!moving||document.hidden)return;const dt=last?Math.min(2,(now-last)/16.667):1;last=now;paint(now,dt);frame=requestAnimationFrame(tick)}
  function start(){if(!frame&&!disposed&&moving&&!document.hidden){last=0;frame=requestAnimationFrame(tick)}}
  function location(e:PointerEvent){const box=canvas!.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}}
  function down(e:PointerEvent){if(!moving||touch||e.button!==0)return;const p=location(e),now=performance.now();touch={id:e.pointerId,...p,start:now,lastWave:now,lastX:p.x,lastY:p.y};addWave(p.x,p.y,now,1.15);wake=[{...p,at:now}];canvas!.setPointerCapture(e.pointerId);start()}
  function move(e:PointerEvent){if(!moving||!touch||e.pointerId!==touch.id)return;const p=location(e),now=performance.now(),dist=Math.hypot(p.x-touch.lastX,p.y-touch.lastY);touch.x=p.x;touch.y=p.y;if(dist>17&&now-touch.lastWave>85){addWave(p.x,p.y,now,.7);touch.lastWave=now;touch.lastX=p.x;touch.lastY=p.y}const end=wake[wake.length-1];if(!end||Math.hypot(p.x-end.x,p.y-end.y)>5){wake.push({...p,at:now});if(wake.length>55)wake.shift()}}
  function release(e:PointerEvent){if(touch&&e.pointerId===touch.id){if(e.type==="pointerup")addWave(touch.x,touch.y,performance.now(),.65);touch=null}}
  function visibility(){if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;touch=null;waves=[];wake=[]}else start()}
  const observer=new ResizeObserver(rebuild);observer.observe(canvas);rebuild();
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",release);canvas.addEventListener("pointercancel",release);canvas.addEventListener("lostpointercapture",release);document.addEventListener("visibilitychange",visibility);
  return()=>{disposed=true;if(frame)cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",visibility);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",release);canvas.removeEventListener("pointercancel",release);canvas.removeEventListener("lostpointercapture",release)};
 },[moving]);
 return <>
  <div className="entry-atmosphere entry-liquid-field" aria-hidden="true"><canvas ref={canvasRef} className="entry-liquid-canvas"/></div>
  <p className="entry-touch-hint">{moving?"Touch · glide · hold / 触碰 · 滑动 · 长按":"A quiet entrance · 静谧入口"}</p>
  <button className="entry-motion-toggle" type="button" aria-pressed={paused||!!reduced} onClick={()=>setPaused(v=>!v)} disabled={!!reduced}>{reduced?"Reduced motion · 静态":paused?"Resume motion · 继续动画":"Pause motion · 暂停动画"}</button>
 </>;
}
