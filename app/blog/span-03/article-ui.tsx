"use client";
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";

const lines = [
 "This is independent speculation, not an official or verified explanation of Span-03.",
 "I am not affiliated with Respan or authorized to describe its private implementation.",
 "I have not inspected its weights, source code, GPU kernels or infrastructure.",
 "The architectures and diagrams are predictions informed by public information and related research.",
 "Respan may use entirely different techniques. Illustrative numbers are not measured Span-03 benchmarks."
];
export function Disclaimer(){
 const [open,setOpen]=useState(false),[pinned,setPinned]=useState(false);
 const reduce=useReducedMotion(),ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{function outside(e:PointerEvent){if(!ref.current?.contains(e.target as Node)){setOpen(false);setPinned(false)}}document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[]);
 return <div ref={ref} className="relative inline-flex items-center align-middle" onMouseEnter={()=>setOpen(true)} onMouseLeave={()=>{if(!pinned)setOpen(false)}} onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);setPinned(false)}}}>
 <motion.button type="button" whileHover={reduce?undefined:{scale:1.1}} whileTap={reduce?undefined:{scale:.94}} aria-label="Research disclaimer" aria-expanded={open} aria-controls="span-disclaimer" onFocus={()=>setOpen(true)} onBlur={e=>{if(!pinned&&!ref.current?.contains(e.relatedTarget))setOpen(false)}} onClick={()=>{setPinned(!pinned);setOpen(!pinned)}} className="grid h-8 w-8 place-items-center rounded-full bg-red-600 text-base font-semibold text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-600">?</motion.button>
 <AnimatePresence>{open&&<motion.div id="span-disclaimer" initial={{opacity:0,y:reduce?0:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="absolute left-0 top-full z-50 w-[min(320px,80vw)] pt-3 sm:left-auto sm:right-0"><div className="rounded-2xl border border-red-100 bg-white p-5 text-left shadow-xl"><p className="mb-3 text-[10px] font-bold uppercase tracking-[.15em] text-red-600">Research disclaimer</p><div className="space-y-3">{lines.map((line,i)=><motion.p key={line} initial={{opacity:0,y:reduce?0:5}} animate={{opacity:1,y:0}} transition={{delay:reduce?0:i*.09}} className="text-xs font-normal leading-5 tracking-normal text-neutral-700">{line}</motion.p>)}</div></div></motion.div>}</AnimatePresence></div>
}
export function Reveal({children}:{children:ReactNode}){const reduce=useReducedMotion();return <motion.div initial={reduce?false:{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:reduce?0:.45,ease:"easeOut"}}>{children}</motion.div>}
export function ReadingProgress(){const {scrollYProgress}=useScroll();const scaleX=useSpring(scrollYProgress,{stiffness:120,damping:30});return <motion.div aria-hidden="true" style={{scaleX}} className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-neutral-900"/>}
export function Improvement({title,detail,test}:{title:string;detail:string;test:string}){return <Reveal><div className="my-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-7"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">02 / What we could add</p><h3 className="mt-2 text-lg font-semibold tracking-tight text-neutral-950">{title}</h3><p className="mt-2 text-sm leading-7">{detail}</p><div className="mt-4 border-t border-neutral-200 pt-3 text-xs leading-6"><strong>Validation → </strong>{test}</div></div></Reveal>}
