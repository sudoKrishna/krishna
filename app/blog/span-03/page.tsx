import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, Reveal, ReadingProgress, Improvement } from "./article-ui";
import { Pipeline, FrameExplorer, StateDiagram, SchedulerDiagram, MemoryComparison } from "./diagrams";

export const metadata: Metadata = {
 title: "Span-03 Under the Hood? An Inference Engineer's Hypothesis | Krishna Chaudhary",
 description: "An independent, explicitly speculative technical breakdown of Respan Span-03's possible real-time video inference architecture, recurrent memory and GPU optimizations.",
};

function Tag({children}:{children:React.ReactNode}){return <span className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[.1em] text-slate-600">{children}</span>}
function Section({id,n,title,children}:{id:string;n:string;title:string;children:React.ReactNode}){return <section id={id} className="scroll-mt-20 border-t border-slate-200 pt-12"><Reveal><span className="font-mono text-xs tracking-widest text-neutral-500">{n} / INFERENCE NOTES</span><h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{title}</h2></Reveal><div className="mt-6 space-y-5 text-[16px] leading-8 text-neutral-700">{["02","03","04","05"].includes(n)&&<p className="text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-500">01 / What it might be doing</p>}{children}</div></section>}
function C({children}:{children:React.ReactNode}){return <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[.9em] text-slate-900">{children}</code>}
const sources=[
 ["Respan — Introducing Span-03","https://www.respan.ai/blog/introducing-span-3"],
 ["Vision Transformer — An Image Is Worth 16×16 Words","https://arxiv.org/abs/2010.11929"],
 ["Eventful Transformers — Temporal redundancy","https://arxiv.org/abs/2308.13494"],
 ["Mamba — Selective state space models","https://arxiv.org/abs/2312.00752"],
 ["RWKV — Recurrent neural inference","https://arxiv.org/abs/2305.13048"],
 ["FlashAttention — IO-aware GPU algorithms","https://arxiv.org/abs/2205.14135"],
 ["PagedAttention — Memory management for serving","https://arxiv.org/abs/2309.06180"],
 ["TurboQuant — Online vector quantization","https://arxiv.org/abs/2504.19874"],
 ["Orca — Iteration-level scheduling","https://www.usenix.org/conference/osdi22/presentation/yu"]
];
export default function Span03Article(){
 return <main className="min-h-screen bg-[#fdfdfc] text-neutral-950"><ReadingProgress /><div className="mx-auto max-w-[860px] px-5 pb-28 pt-10 sm:px-10">
  <nav className="mb-14 flex flex-wrap items-center justify-between gap-4 text-sm"><Link href="/" className="text-slate-500 hover:text-slate-950">← Back to portfolio</Link><span className="font-mono text-xs text-slate-500">Krishna Chaudhary / Research notes</span></nav>
  <header><Reveal>
   <div className="flex flex-wrap gap-2"><Tag>Independent research</Tag><Tag>Hypothetical architecture</Tag><Tag>December 2026</Tag></div>
   <h1 className="mt-7 max-w-[800px] text-4xl font-semibold leading-[1.08] tracking-[-.065em] sm:text-[64px]">Span-03 under the hood <Disclaimer /> <span className="text-slate-500">An inference engineer’s hypothesis.</span></h1>
   <p className="mt-7 max-w-[720px] text-lg leading-8 text-slate-600">What might it take to serve always-on video perception efficiently? An exploration of frame embeddings, question-conditioned memory, recurrent state, GPU scheduling and engineering trade-offs — without claiming to know Respan’s private implementation.</p>
   <p className="mt-5 text-xs uppercase tracking-widest text-slate-500">By Krishna Chaudhary · Technical exploration · 15 min read</p>
  </Reveal></header>
  <p className="my-8 border-l-2 border-red-500 pl-4 text-sm leading-6 text-neutral-600">Independent hypotheses, not verified Respan internals. Open the red question mark above for the full disclaimer.</p>
  <div className="grid gap-3 sm:grid-cols-3">{[["PUBLIC","What Respan actually disclosed"],["HYPOTHESIS","What the internals could look like"],["PROPOSAL","What I would benchmark or improve"]].map(([a,b])=><div className="rounded-xl border border-slate-200 p-4" key={a}><p className="font-mono text-xs font-bold text-violet-700">{a}</p><p className="mt-2 text-sm leading-6 text-slate-600">{b}</p></div>)}</div>
  <nav aria-label="Article contents" className="my-12 rounded-xl border border-slate-200 bg-slate-50 p-5"><p className="text-xs font-bold uppercase tracking-widest text-slate-500">In this article</p><div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">{[["public","What we know"],["architecture","A possible frame pipeline"],["vision","From pixels to embeddings"],["memory","How state might persist"],["serving","Serving hundreds of streams"],["optimization","What could make it faster"],["experiments","How to test the predictions"],["reading","Sources and further reading"]].map(([id,name])=><a key={id} href={`#${id}`} className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-violet-700">{name}</a>)}</div></nav>
  <article className="space-y-20">
   <Section id="public" n="01" title="What do we actually know about Span-03?">
    <p>Respan describes Span-03 as a <strong>Stateful Perception Model (SPM)</strong> for continuous, real-time video understanding. Its public materials describe natural-language questions supplied ahead of time, sustained frame processing, and structured outputs such as decisions, counts and heatmaps. Respan describes an RNN-based approach that remembers information relevant to the question. Their promotional numbers include roughly 5–10 frames per second and a low advertised hourly stream cost. These are <strong>vendor statements, not independently reproduced results here</strong>.</p>
    <p>The crucial distinction: <strong>a behavior is not an implementation.</strong> “Remembers what matters” does not tell us the state tensor shape, recurrent cell, quantization format, video backbone, GPU scheduler or storage policy. Those details cannot be deduced from a demo.</p>
    <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[550px] text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-3">Question</th><th className="p-3">Status</th></tr></thead><tbody>{[["Continuous video perception and question-conditioned memory","Publicly described"],["The exact vision encoder and patch count","Unknown"],["Whether its temporal core uses an LSTM, GRU, SSM or custom cell","Unknown"],["Whether it uses FP4, FP8, CUDA Graphs or a custom kernel","Unknown"],["Whether it uses continuous cross-stream batching","Unknown"],["A recurrent-style state update as a useful mental model","Reasoned hypothesis"]].map(([a,b])=><tr className="border-t" key={a}><td className="p-3">{a}</td><td className="p-3 font-medium">{b}</td></tr>)}</tbody></table></div>
   </Section>
   <Section id="architecture" n="02" title="A plausible path from a camera to a decision">
    <p>Imagine asking a camera: “Did the worker leave the safety gate open?” A conventional system might repeatedly run perception over fresh frames plus an expanding history. A stateful system can try to encode each new frame once and carry a compressed temporal representation forward. This is <em>one possible design</em>; it is not a claim about Span-03's code.</p>
    <Pipeline/>
    <p>Conceptually, if <C>I[t]</C> is the frame, <C>Q</C> the question and <C>h[t−1]</C> prior memory, we could write <C>z[t] = Vision(I[t])</C>, <C>q = Text(Q)</C>, <C>h[t] = Recur(h[t−1], z[t], q)</C>, and <C>y[t] = Head(h[t])</C>. This notation explains an architectural family, not a discovered implementation.</p>
   <Improvement title="Pipeline scheduling" detail="Separate frame ingestion from GPU execution with bounded queues and question embedding reuse. Preserve timestamps and stream order." test="Measure queue delay, end-to-end latency and dropped frames."/>
   </Section>
   <Section id="vision" n="03" title="What could happen at the vision level?">
    <p>The first compute-heavy step might be image encoding. A ViT-like encoder divides a frame into patches and maps them into feature vectors. As an illustration, a 224×224 image with 16×16 patches yields 196 patches, but <strong>none of those dimensions have been established for Span-03</strong>. The encoder might instead be convolutional, hybrid or otherwise specialized.</p>
    <FrameExplorer/>
    <p>At 5 FPS, the stream presents a new frame every 200 ms. Adjacent frames often share most of their visual content. An appealing optimization is to cache features from stable image regions and recompute changed ones, similar in motivation to research on Eventful Transformers. But global attention can make apparently unchanged patches depend on changed ones, so any shortcut needs correctness tests and periodic full refreshes.</p>
   <Improvement title="Temporal feature reuse + GPU-native decode" detail="Use a change mask only where encoder dependencies allow reuse; periodically refresh full features. Profile hardware video decode and transfer overhead." test="Compare encoder milliseconds, event recall and accuracy after scene cuts."/>
   </Section>
   <Section id="memory" n="04" title="How might a model remember without growing forever?">
    <p>For an ordinary transformer that retains all historic visual tokens, KV cache storage grows with context length. A <em>fixed-size</em> recurrent state would instead keep per-stream memory bounded while frames continue arriving. A recurrent update might look like <C>h[t] = F(h[t−1], z[t], q)</C>. It could contain a gate that selectively forgets or writes information, but the actual Span-03 state structure has not been released.</p>
    <StateDiagram/>
    <p>Bounded state does not mean unlimited perfect memory. It trades retention of raw history for compression. If the question asks about an event that occurred hours ago, information may have been discarded or corrupted. Long-horizon recall, state drift and rare-event detection are the important tests.</p>
    <MemoryComparison/>
    <p>Could we quantize the state? Maybe. FP8 or other vector compression could reduce per-stream VRAM use, but repeatedly quantizing and updating a hidden state may accumulate errors. TurboQuant is relevant as research on vector compression, not proof that it is suitable for this particular model. Keep important accumulators at higher precision until experiments demonstrate otherwise.</p>
   <Improvement title="Compact state pool + mixed precision" detail="Preallocate per-stream slots; test FP8 or vector compression only on state components that tolerate error. Keep sensitive accumulators in higher precision." test="Measure bytes per stream, long-horizon recall and drift over repeated updates."/>
   </Section>
   <Section id="serving" n="05" title="How would I serve many simultaneous streams?">
    <p>Traditional autoregressive LLM serving dynamically batches tokens. A stateful video serving engine could instead form <strong>frame-level batches across independent streams</strong> while preserving the order of frames within each stream. Each active stream maintains its own state, deadline, last processed timestamp and admission status.</p>
    <SchedulerDiagram/>
    <p>Imagine a 5 FPS service: each stream has a 200 ms frame interval. If we batch too aggressively, throughput might improve while events arrive late. I would implement a deadline-aware ready queue, state-slot allocation, dynamic batch sizing, stale-frame policy and stream affinity so state is not shuffled unnecessarily across GPUs.</p>
    <div className="rounded-xl bg-slate-950 p-5 font-mono text-xs leading-6 text-slate-100"><pre className="overflow-x-auto">{`while serving:
    ready = scheduler.pick_before_deadline()
    frames = gather_frames(ready)
    states = state_pool.gather(ready)
    features = encode(frames)
    outputs, next_states = recur(features, states)
    state_pool.scatter(ready, next_states)
    publish(outputs)`}</pre></div>
    <p>This is illustrative pseudocode for an engine I might build, not extracted Respan source code.</p>
   <Improvement title="Deadline-aware continuous batching + CUDA Graphs" detail="Group independent streams with compatible shapes, keep state GPU-local, and capture stable execution paths where supported." test="Compare aggregate FPS, p95 latency, deadline misses and GPU utilization."/>
   </Section>
   <Section id="optimization" n="06" title="What optimizations would I investigate?">
    <p>The productive question is not “Does Span-03 use every vLLM trick?” It is “What is the current bottleneck under realistic video traffic?” My starting hypothesis would prioritize temporal redundancy, state placement and deadline-aware execution over transformer-specific optimizations.</p>
    <div className="grid gap-3 sm:grid-cols-2">{[
     ["Temporal feature caching","Reuse valid frame features; benchmark encoder time and drift."],
     ["State-aware continuous batching","Combine independent streams without breaking temporal ordering."],
     ["Preallocated state pool","Remove allocations and control GPU memory fragmentation."],
     ["CUDA Graphs and kernel fusion","Test launch-bound workloads and compatible recurrent operations."],
     ["Adaptive FPS","Lower compute in quiet scenes; measure missed short events."],
     ["GPU-native decode","Profile NVDEC and host-device transfer cost."],
     ["FP8/FP4 experiments","Compare throughput, accuracy and actual kernel support."],
     ["Question embedding reuse","Cache identical question representations where valid."]
    ].map(([title,body],i)=><div className="rounded-xl border border-slate-200 p-5" key={title}><span className="font-mono text-xs text-violet-700">HYPOTHESIS {String(i+1).padStart(2,"0")}</span><h3 className="mt-2 font-semibold text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></div>)}</div>
    <p>FlashAttention would matter only if there are attention-heavy blocks; PagedAttention only if the model actually has sizable token KV caches; speculative decoding only if there is an autoregressive decoding stage. Those are <strong>conditional</strong>, not universal, optimizations. A recurrent memory manager could be simpler and more useful than paging token history.</p>
   </Section>
   <Section id="experiments" n="07" title="How would we prove any of these ideas?">
    <p>Before claiming a speedup, establish a reproducible BF16 baseline on a specified GPU and dataset. Measure aggregate processed FPS, p50/p95/p99 end-to-end frame latency, active stream count, VRAM per stream, decode time, encoder time, recurrent update time and event-level accuracy. Report both per-stage microbenchmarks and full-system latency.</p>
    <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-3">Run</th><th className="p-3">Change</th><th className="p-3">What to verify</th></tr></thead><tbody>{[["B0","Baseline","Accuracy, FPS, latency, VRAM"],["B1","Cross-stream batching","Throughput and p95 deadlines"],["B2","Temporal feature reuse","Encoder compute and event recall"],["B3","State quantization","VRAM and long-horizon drift"],["B4","CUDA Graphs / fusion","Kernel overhead and overall latency"],["B5","Adaptive FPS","GPU savings and missed events"]].map(row=><tr className="border-t" key={row[0]}>{row.map(cell=><td key={cell} className="p-3">{cell}</td>)}</tr>)}</tbody></table></div>
    <p>Run one change at a time and then evaluate combinations. Use quiet scenes, abrupt motion, occlusions, camera cuts, long idle periods and rare events. A throughput improvement that loses safety-critical events is not a useful win.</p>
   </Section>
   <Section id="reading" n="08" title="Sources, related papers and what remains unknown">
    <p>The first link is Respan's own announcement. The others are <strong>adjacent research that informs the hypotheses</strong>; none should be read as evidence that Respan implemented the corresponding technique.</p>
    <ul className="space-y-2">{sources.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-violet-700 underline decoration-violet-200 underline-offset-4 hover:text-violet-900">{title} ↗</a></li>)}</ul>
    <p>Open questions include the vision backbone, recurrent cell type, hidden-state shape, GPU kernel design, precise quantization, stream scheduler, multi-camera scaling, accuracy over long horizons and whether the published demonstrations reflect typical deployment conditions.</p>
    <div className="rounded-xl border-l-4 border-violet-400 bg-neutral-50 p-5"><strong>The takeaway</strong><p className="mt-2">The interesting research direction is not reverse-engineering secrets from a demo. It is designing and benchmarking a stateful perception serving engine that minimizes redundant visual compute, carefully manages recurrent memory and keeps real-time promises under load. Everything above is a testable hypothesis until code, technical documentation or independent measurements prove more.</p></div>
   </Section>
  </article>
  <footer className="mt-20 border-t pt-7 text-sm text-slate-500"><Link href="/" className="underline underline-offset-4">← Back to portfolio</Link><p className="mt-4">© Krishna Chaudhary · Independent engineering notes · Not affiliated with Respan.</p></footer>
 </div></main>;
}
