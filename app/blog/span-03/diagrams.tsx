"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import styles from "./controls.module.css";

function Slider({label,min,max,step=1,value,onChange,unit=""}:{
 label:string; min:number; max:number; step?:number; value:number; onChange:(value:number)=>void; unit?:string
}){
 const format=(n:number)=>n.toLocaleString("en-US")+unit;
 return <label className="block min-w-0 text-sm font-medium text-slate-700">
  <span className="flex items-center justify-between gap-2">{label}
   <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs tabular-nums">{format(value)}</span>
  </span>
  <input className={styles.slider} type="range" aria-label={label} aria-valuetext={format(value)}
   style={{"--filled":`${100*(value-min)/(max-min)}%`} as React.CSSProperties}
   min={min} max={max} step={step} value={value} onChange={e=>onChange(e.currentTarget.valueAsNumber)}/>
  <span className="flex justify-between font-mono text-xs text-slate-500" aria-hidden="true">
   <span>{format(min)}</span><span>{format(max)}</span>
  </span>
 </label>
}

type BoxProps={title:string;detail?:string;tone?:string};
function Node({title,detail,tone="slate"}:BoxProps){
 const colors:Record<string,string>={slate:"border-slate-300 bg-slate-50",blue:"border-blue-400 bg-blue-50",zinc:"border-zinc-400 bg-zinc-50",green:"border-emerald-400 bg-emerald-50",amber:"border-amber-400 bg-amber-50"};
 const reduce=useReducedMotion();
 return <motion.div layout initial={reduce?false:{opacity:0,y:8}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:reduce?0:.35}} className={`rounded-xl border-2 px-3 py-3 text-center shadow-[2px_3px_0_rgba(15,23,42,.045)] ${colors[tone]||colors.slate}`}><p className="text-[13px] font-semibold text-slate-900">{title}</p>{detail&&<p className="mt-1 text-xs leading-5 text-slate-600">{detail}</p>}</motion.div>;
}
function Arrow(){const reduce=useReducedMotion();return <div aria-hidden="true" className="relative mx-auto flex h-9 w-5 justify-center"><svg viewBox="0 0 20 36" className="h-9 w-5"><path d="M10 1 V29 M5 24 L10 30 L15 24" stroke="#94a3b8" strokeWidth="1.5" fill="none"/><motion.circle cx="10" cy="4" r="2.5" fill="#334155" animate={reduce?undefined:{cy:[4,27],opacity:[0,1,0]}} transition={{duration:1.6,repeat:Infinity,ease:"linear"}}/></svg></div>}
function Figure({caption,children}:{caption:string;children:React.ReactNode}){return <figure className="my-9 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,.035)]"><div>{children}</div><figcaption className="mt-5 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">{caption} All model-internal diagrams are hypothetical, not an architecture released or confirmed by Respan.</figcaption></figure>}
function Patch({active=false,muted=false}:{active?:boolean;muted?:boolean}){return <motion.span layout transition={{duration:.25}} className={`motion-safe:transition-colors motion-safe:duration-300 aspect-square rounded-[2px] border ${active?"border-amber-500 bg-amber-300":muted?"border-slate-200 bg-slate-100":"border-blue-200 bg-blue-100"}`}/>}
export function Pipeline(){
 return <Figure caption="Figure 1 — A plausible end-to-end video inference path.">
 <div className="mx-auto max-w-lg"><Node title="Camera / RTSP / video frames" detail="Continuous frames arrive from a live stream."/><Arrow/><Node title="Decode + sample frames" detail="Possible resize, colorspace conversion and normalization."/><Arrow/><Node title="Vision feature encoder" detail="Represent each frame as spatial features or patch embeddings." tone="blue"/><Arrow/><div className="grid grid-cols-2 gap-3"><Node title="Question representation" detail="What are we looking for?" tone="amber"/><Node title="Previous memory" detail="What has happened so far?" tone="zinc"/></div><Arrow/><Node title="Stateful temporal computation" detail="A possible recurrent or compact-memory update." tone="zinc"/><Arrow/><div className="grid grid-cols-3 gap-2"><Node title="Decision" detail="yes / no" tone="green"/><Node title="Count" detail="objects" tone="green"/><Node title="Location" detail="box / heatmap" tone="green"/></div></div>
 </Figure>
}
export function FrameExplorer(){
 const [step,setStep]=useState(2);const [reuse,setReuse]=useState(true);
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
  if(!playing) return;
  const timer=window.setInterval(()=>setStep(current=>(current+1)%6),750);
  return ()=>window.clearInterval(timer);
 },[playing]);
 return <Figure caption="Figure 2 — Interactive toy frame grid. The 8×8 squares are illustrations, not Span-03's real patch count. Reuse is not automatically valid for global-attention encoders.">
 <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">Frame-level visual redundancy</p><div className="flex items-center gap-2"><button type="button" onClick={()=>setPlaying(!playing)} className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white">{playing?"Pause":"Play"}</button><button type="button" aria-label="Previous frame" disabled={step===0} onClick={()=>{setPlaying(false);setStep(step-1)}} className="rounded-lg border px-3 py-1.5 text-sm">←</button><span className="text-xs font-mono">t = {step}</span><button type="button" aria-label="Next frame" disabled={step===5} onClick={()=>{setPlaying(false);setStep(step+1)}} className="rounded-lg border px-3 py-1.5 text-sm">→</button></div></div>
 <div className="mt-5 grid grid-cols-2 gap-5">{["Previous frame","Current frame"].map((label,kind)=><div key={label}><p className="mb-2 text-center text-xs text-slate-500">{label}</p><div className="mx-auto grid max-w-56 grid-cols-8 gap-1 rounded-lg border bg-slate-50 p-2">{Array.from({length:64},(_,i)=>{const x=i%8,y=Math.floor(i/8);const motionX=kind===0?Math.max(0,step-1):step;return <Patch key={i} active={x>=motionX+1&&x<=motionX+2&&y>=3&&y<=4} muted={kind===1&&reuse}/>})}</div></div>)}</div>
 <label className="mt-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={reuse} onChange={e=>setReuse(e.target.checked)}/>Illustrate cached unchanged regions</label>
 <p className="mt-3 text-sm leading-6 text-slate-600">A possible optimization computes a change mask, then reuses <em>valid</em> cached features for stable regions. The encoder architecture determines whether reuse is correct or whether a changed region also changes its neighbors’ representations.</p>
 </Figure>
}
export function StateDiagram(){
 const [count,setCount]=useState(3);
 return <Figure caption="Figure 3 — A recurrent-state thought experiment; the hidden state shape and recurrence are unknown.">
 <Slider label="Frame steps" min={2} max={5} value={count} onChange={setCount}/>
 <div className="mt-5 flex gap-3 overflow-x-auto pb-2">{Array.from({length:count},(_,i)=><div className="min-w-[125px] flex-1" key={i}><Node title={`Frame ${i+1}`} detail="visual features"/><Arrow/><Node title={`State h${i+1}`} detail={i===0?"initialized":`updated from h${i}`} tone="zinc"/>{i<count-1&&<p className="mt-2 text-right text-xs text-zinc-600">→ carry state</p>}</div>)}</div>
 <p className="mt-4 rounded-lg bg-slate-50 p-3 font-mono text-xs">h[t] = F(h[t−1], vision(frame[t]), question)</p>
 </Figure>
}
export function SchedulerDiagram(){
 const [streams,setStreams]=useState(4);const [batch,setBatch]=useState(3);
 return <Figure caption="Figure 5 — A proposed cross-stream batch. Frames inside one stream must be processed in temporal order.">
 <div className="grid gap-6 sm:grid-cols-2">
  <Slider label="Streams" min={2} max={8} value={streams} onChange={setStreams}/>
  <Slider label="Batch capacity" min={1} max={8} value={batch} onChange={setBatch}/>
 </div>
 <p className="mt-6 border-t border-slate-100 pt-4 text-sm tabular-nums">{Math.min(streams,batch)} selected · {Math.max(0,streams-batch)} waiting · {Math.max(0,batch-streams)} unused slots</p>
 <div className="mt-5 space-y-2">{Array.from({length:streams},(_,i)=><div key={i} className="flex items-center gap-2"><span className="w-16 text-xs text-slate-500">Stream {i+1}</span>{Array.from({length:4},(_,j)=><div key={j} className={`min-w-0 flex-1 rounded border p-2 motion-safe:transition-colors motion-safe:duration-300 text-center font-mono text-xs ${j===0&&i<batch?"border-blue-400 bg-blue-100":"border-slate-200 bg-slate-50"}`}>F{j+1}</div>)}</div>)}</div>
 <Arrow/><Node title="Deadline-aware batch executor" detail={`Example: ${Math.min(streams,batch)} ready frames grouped; each retains its own state.`} tone="blue"/>
 </Figure>
}
export function MemoryComparison(){
 const reduce=useReducedMotion();
 const [concurrency,setConcurrency]=useState(1000),[size,setSize]=useState(8);
 const total=concurrency*size/1024;
 const scale=2**Math.ceil(Math.log2(total));
 return <Figure caption="Figure 4 — Illustrative memory arithmetic, not a Span-03 measurement. Assumes an 8 MiB BF16 state per stream by default.">
 <div className="grid gap-6 sm:grid-cols-2">
  <Slider label="Concurrent streams" min={100} max={5000} step={100} value={concurrency} onChange={setConcurrency}/>
  <Slider label="BF16 state per stream" min={1} max={32} value={size} onChange={setSize} unit=" MiB"/>
 </div>
 <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">Total state memory · 0–{scale} GiB</p>
 <div className="mt-6 space-y-4">{[{name:"BF16",factor:1},{name:"8-bit (idealized)",factor:.5},{name:"4-bit (idealized)",factor:.25}].map(row=><div key={row.name}><div className="flex justify-between text-sm"><span>{row.name}</span><b>{(total*row.factor).toFixed(2)} GiB</b></div><div className="mt-2 h-3 rounded-full bg-slate-100"><motion.div className="h-3 rounded-full bg-slate-700" initial={reduce?false:{width:0}} whileInView={{width:`${total*row.factor*100/scale}%`}} viewport={{once:true}} transition={{duration:reduce?0:.24}}/></div></div>)}</div><p className="mt-4 text-xs text-slate-500">Excludes quantization metadata, weights, activations, allocation overhead and possible precision-sensitive accumulators. Actual error may accumulate across long streams.</p>
 </Figure>
}

export function Capacity(){
 const [fps,setFps]=useState(1000);
 const [rate,setRate]=useState(5);
 const [usage,setUsage]=useState(80);
 const limit=fps*usage/(100*rate);
 return <Figure caption="Figure 6 — Compute ceiling for an illustrative workload. Doubling throughput assumes the same usable fraction and frame rate.">
  <div className="grid gap-6 sm:grid-cols-3">
   <Slider label="GPU frames/s" min={100} max={5000} step={100} value={fps} onChange={setFps}/>
   <Slider label="FPS per stream" min={1} max={30} value={rate} onChange={setRate}/>
   <Slider label="Usable fraction" min={10} max={100} step={5} value={usage} onChange={setUsage} unit="%"/>
  </div>
  <output className="mt-6 block rounded-xl bg-slate-50 p-5 text-sm tabular-nums">
   <strong className="block text-3xl font-light">{Math.floor(limit)} streams</strong>
   ⌊{fps} × {usage/100} / {rate}⌋ · {Math.floor(2*limit)} streams at twice the throughput
  </output>
 </Figure>
}
