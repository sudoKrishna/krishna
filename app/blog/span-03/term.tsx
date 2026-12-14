"use client";

import { useId, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./controls.module.css";

const notes = {
 SPM: [
  "Stateful perception model",
  "A stateful model carries information from one observation to the next. Here SPM describes a way to organize a video task. It leaves the choice of neural network open.",
  "sₜ = update(sₜ₋₁, frameₜ, question)\nanswerₜ = read(sₜ, question)",
  "For “Is the gate open?” the latest unobstructed frame might suffice. For “Has it been open for 30 seconds?” the model also needs an opening time and a policy for gaps in visibility.",
  "Show two clips ending on the same open gate. In one, it opened a second ago. In the other, it has been open for a minute. A duration-sensitive answer should change even though the final pixels match."
 ],
 RNN: [
  "Recurrent neural network",
  "An RNN applies the same learned update at every time step. Its hidden state is a vector passed between steps. Each camera has its own vector while all cameras can share the learned weights.",
  "hₜ = tanh(Wₓxₜ + Wₕhₜ₋₁ + W_q q + b)\nyₜ = sigmoid(wᵀhₜ + c)",
  "In this simple cell, xₜ holds visual features, q encodes the question and b is a bias. If xₜ has 256 entries and hₜ has 128, Wₓ is 128 × 256 and Wₕ is 128 × 128. The final dot product gives a scalar that sigmoid maps into (0, 1).",
  "Set the previous state to zero at every step and compare delayed-event recall. A drop would indicate that the trained model uses its history. Gated cells such as GRUs learn how much of that history to retain."
 ],
 "KV cache": [
  "Key–value cache",
  "An attention layer compares a query with stored keys and combines the corresponding values. Keeping past keys and values avoids recomputing them at the next step.",
  "bytes = 2 × L × T × H × d × b",
  "L counts layers, T retained tokens, H key–value heads, d entries per head and b bytes per entry. The factor two counts both keys and values. With 16 layers, 4 heads, 64 entries and 2 bytes, each token needs 16 KiB.",
  "At 76,800 tokens this example uses 1.17 GiB per stream. A sliding window caps T by discarding older tokens. Paging alone changes allocation, leaving the size of the retained data unchanged."
 ],
 BF16: [
  "Brain floating point, 16 bits",
  "BF16 uses one sign bit, eight exponent bits and seven fraction bits. The exponent covers a wide range, but nearby values may round to the same representation.",
  "storage = elements × bits / 8",
  "A state of 4,194,304 scalars occupies 8 MiB at 16 bits. Packing each into eight or four bits brings the payload to 4 or 2 MiB before scales, padding and other metadata.",
  "Compare a low-precision run against a higher-precision reference on identical frames. Track when decisions first diverge, especially near a threshold."
 ],
 quantization: [
  "Quantization and recurrent drift",
  "Quantization maps many values to a smaller set of codes. For symmetric integer quantization, a positive scale Δ determines the spacing between representable values.",
  "k = clamp(round(x / Δ), −127, 127)\nx̂ = Δ × k",
  "For Δ = 0.1, the value 0.34 becomes code 3 and reconstructs as 0.30. That difference feeds the next update when the compressed value is part of persistent state.",
  "If each update amplifies differences by at most L and adds error at most ε, then eₜ ≤ L eₜ₋₁ + ε. Starting at zero, L below one bounds the error by ε/(1−L). For L = 1 the bound grows as tε. Measure drift before assuming either regime."
 ],
 "continuous batching": [
  "Continuous batching",
  "At each execution step a scheduler can reconsider which streams are ready. A stream becomes eligible when its frame has arrived and its preceding state update has finished.",
  "capacity in frames/s = B / τ",
  "If a batch of eight takes 10 ms, an uninterrupted executor processes 800 frames per second. At five frames per second per camera that is 160 streams before overhead.",
  "Measure latency from capture to publication. A queue can keep the GPU busy while frames grow stale. Report missed deadlines alongside throughput."
 ],
 "vision encoder": [
  "Vision encoder",
  "The encoder turns pixels into features. A patch-based encoder splits an image into tiles, flattens each tile and projects it into a learned vector space.",
  "patches = (height / p) × (width / p)",
  "For a 224 × 224 RGB image and p = 16, each of 196 tiles contains 768 input numbers. A learned matrix can project those numbers into a vector of any chosen width.",
  "Change one tile and compare features layer by layer. Once attention mixes information across tiles, even a visually identical tile may need a new representation."
 ],
 "CUDA Graphs": [
  "CUDA Graphs",
  "A graph records GPU operations and their dependencies so a repeated workload can be submitted with less CPU launch work. Kernel fusion separately changes the operations themselves.",
  "break-even replays > capture cost / saving per replay",
  "A 30 ms setup cost and a saving of 0.1 ms per batch require more than 300 replays for a net time saving. Include the cost of copying fresh inputs into stable buffers.",
  "Try separate captures for common batch sizes. Compare against ordinary execution at equal load and check that each stream receives the correct updated state."
 ]
};

export function Term({name}:{name:keyof typeof notes}) {
 const [open,setOpen]=useState(false);
 const id=useId();
 const [title,definition,equation,example,test]=notes[name];
 return <>
  <button type="button" aria-haspopup="dialog" className="cursor-pointer font-medium text-slate-950 underline decoration-dotted decoration-slate-500 underline-offset-4 hover:decoration-solid"
   onClick={()=>setOpen(true)}>{name}</button>
  {open && createPortal(<dialog onClose={()=>setOpen(false)} ref={node=>{if(node && !node.open) node.showModal()}} aria-labelledby={id} className={styles.drawer}
   onClick={event=>{if(event.target===event.currentTarget) event.currentTarget.close()}}>
   <span className="block min-h-full bg-white px-6 pb-12 text-left text-base font-normal leading-7 text-slate-700 sm:px-9">
    <span className="sticky top-0 mb-8 flex items-center justify-between border-b border-slate-200 bg-white py-5">
     <span className="font-mono text-xs uppercase tracking-widest">Span-03 / Field notes</span>
     <button type="button" className="cursor-pointer rounded-full border border-slate-200 px-4 py-1 text-sm" onClick={event=>event.currentTarget.closest("dialog")?.close()}>Close ×</button>
    </span>
    <span id={id} className="mb-5 block text-3xl font-light tracking-tight text-slate-950">{title}</span>
    {definition}
    <code className="my-6 block rounded-xl bg-slate-100 p-4 text-sm leading-7 whitespace-pre-wrap">{equation}</code>
    {example}
    <strong className="mt-8 mb-2 block text-slate-950">How to test it</strong>
    {test}
   </span>
  </dialog>,document.body)}
 </>;
}
