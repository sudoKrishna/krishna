"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useState, useEffect } from "react";
import type { ReactNode } from "react";

const sections = [
 ["public","What we know"], ["architecture","Frame pipeline"],
 ["vision","Vision encoder"], ["memory","Stream memory"],
 ["serving","Batch scheduling"], ["optimization","What to improve"],
 ["experiments","Experiments"], ["reading","Sources"],
];

export function SectionNav(){
 const [active,setActive]=useState(0);
 useEffect(()=>{
  const targets=sections.map(([id])=>document.getElementById(id));
  function update(){
   let index=0;
   targets.forEach((target,i)=>{
    if(target && target.getBoundingClientRect().top<=window.innerHeight*.3) index=i;
   });
   if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2) index=sections.length-1;
   setActive(index);
  }
  update();
  window.addEventListener("scroll",update,{passive:true});
  window.addEventListener("resize",update);
  return ()=>{
   window.removeEventListener("scroll",update);
   window.removeEventListener("resize",update);
  };
 },[]);
 return <nav aria-label="Article sections" className="mb-10 xl:fixed xl:left-[calc(50%-600px)] xl:top-1/2 xl:max-h-[85vh] xl:-translate-y-1/2 xl:overflow-y-auto">
  <p className="mb-4 text-xs font-medium uppercase tracking-widest text-slate-500">Sections</p>
  <div className="grid grid-cols-2 xl:grid-cols-1">
   {sections.map(([id,title],i)=><a key={id} href={`#${id}`} aria-current={active===i?"location":undefined}
    className="flex gap-2 border-l-2 border-slate-200 px-2 py-2 text-sm text-slate-500 transition-colors hover:text-black aria-current:border-slate-900 aria-current:font-medium aria-current:text-slate-950">
    <span className="font-mono text-xs leading-5">0{i+1}</span>{title}
   </a>)}
  </div>
 </nav>
}
export function Reveal({children}:{children:ReactNode}){const reduce=useReducedMotion();return <motion.div initial={reduce?false:{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:reduce?0:.45,ease:"easeOut"}}>{children}</motion.div>}
export function Improvement({title,detail,test}:{title:string;detail:string;test:string}){return <Reveal><div className="my-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:p-7"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">Proposed improvement</p><h3 className="mt-2 text-lg font-semibold tracking-tight text-neutral-950">{title}</h3><p className="mt-2 text-sm leading-7">{detail}</p><div className="mt-4 border-t border-neutral-200 pt-3 text-xs leading-6"><strong>Validation → </strong>{test}</div></div></Reveal>}
