import { Evidence, History, Results } from "./research";
import { Term } from "./term";
import type { Metadata } from "next";
import Link from "next/link";
import { SectionNav, Reveal, Improvement } from "./article-ui";
import { Capacity, Pipeline, FrameExplorer, StateDiagram, SchedulerDiagram, MemoryComparison } from "./diagrams";

export const metadata: Metadata = {
 title: "Span-03 under the hood | Krishna Chaudhary",
 description: "An independent, explicitly speculative technical breakdown of Respan Span-03's possible real-time video inference architecture, recurrent memory and GPU optimizations.",
};

function Section({id,n,title,children}:{id:string;n:string;title:string;children:React.ReactNode}){return <section id={id} className="scroll-mt-20 border-t border-slate-200 pt-12"><Reveal><span className="font-mono text-xs tracking-widest text-neutral-500">SECTION {n}</span><h2 className="mt-3 text-2xl font-medium tracking-tight text-slate-950 sm:text-3xl">{title}</h2></Reveal><div className="mt-6 space-y-5 text-[16px] leading-8 text-neutral-700">{children}</div></section>}
function C({children}:{children:React.ReactNode}){return <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[.9em] text-slate-900">{children}</code>}
const sources=[
 ["Respan — Introducing Span-03","https://www.respan.ai/blog/introducing-span-3"],
 ["Respan — Span-02 model card","https://huggingface.co/respanai/span-02"],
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
 return <main className="min-h-screen bg-[#fdfdfc] text-neutral-950"><div className="mx-auto max-w-[860px] px-5 pb-28 pt-10 sm:px-10">
  <nav className="mb-14 flex flex-wrap items-center justify-between gap-4 text-sm"><Link href="/" className="text-slate-500 hover:text-slate-950">← Back to portfolio</Link></nav>
  <header className="mb-12"><Reveal>
   <h1 className="text-4xl font-light leading-tight tracking-[-.05em] sm:text-[64px]">Span-03 under the hood</h1>
   <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">A camera sees a gate swing open. A minute later, someone walks in front of it. What should a video model remember while the gate is out of sight, and how much GPU memory would it take to do that for a thousand cameras?</p>
   <p className="mt-5 text-sm text-slate-500">By Krishna Chaudhary</p>
  </Reveal></header>
  <SectionNav />
  <article className="space-y-20">
   <Section id="public" n="01" title="What do we actually know about Span-03?">
    <Evidence/>
   </Section>
   <Section id="architecture" n="02" title="A plausible path from a camera to a decision">
    <p>Imagine asking a camera: “Did the worker leave the safety gate open?” A conventional system might repeatedly run perception over fresh frames plus an expanding history. A stateful system can try to encode each new frame once and carry a compressed temporal representation forward. This is <em>one possible design</em>; it is not a claim about Span-03’s code.</p>
    <Pipeline/>
    <p>For the gate question, start a timer when the gate first appears open. If a worker blocks the view, keep the last observation and its timestamp. Mark the current view as uncertain. Once the worker moves, a closed gate clears the timer. An open gate gives us two observations, but we still cannot tell whether it closed briefly in between.</p>
    <p>Conceptually, if <C>I[t]</C> is the frame, <C>Q</C> the question and <C>h[t−1]</C> prior memory, we could write <C>z[t] = Vision(I[t])</C>, <C>q = Text(Q)</C>, <C>h[t] = Recur(h[t−1], z[t], q)</C>, and <C>y[t] = Head(h[t])</C>. This notation explains an architectural family, not a discovered implementation.</p>
   <Improvement title="Pipeline scheduling" detail="Separate frame ingestion from GPU execution with bounded queues and question embedding reuse. Preserve timestamps and stream order." test="Measure queue delay, end-to-end latency and dropped frames."/>
   </Section>
   <Section id="vision" n="03" title="What could happen at the vision level?">
    <p>The first compute-heavy step might be image encoding. A transformer-based <Term name="vision encoder"/> divides a frame into patches and maps them into feature vectors. As an illustration, a 224×224 image with 16×16 patches yields 196 patches, but <strong>none of those dimensions have been established for Span-03</strong>. The encoder might instead be convolutional, hybrid or otherwise specialized.</p>
    <FrameExplorer/>
    <p>At 5 FPS, the stream presents a new frame every 200 ms. Adjacent frames often share most of their visual content. An appealing optimization is to cache features from stable image regions and recompute changed ones, similar in motivation to research on Eventful Transformers. But global attention can make apparently unchanged patches depend on changed ones, so any shortcut needs correctness tests and periodic full refreshes.</p>
   <Improvement title="Temporal feature reuse + GPU-native decode" detail="Use a change mask only where encoder dependencies allow reuse; periodically refresh full features. Profile hardware video decode and transfer overhead." test="Compare encoder milliseconds, event recall and accuracy after scene cuts."/>
   </Section>
   <Section id="memory" n="04" title="How might a model remember without growing forever?">
    <p>For an ordinary transformer that retains all historic visual tokens, KV cache storage grows with context length. A <em>fixed-size</em> recurrent state would instead keep per-stream memory bounded while frames continue arriving. A recurrent update might look like <C>h[t] = F(h[t−1], z[t], q)</C>. It could contain a gate that selectively forgets or writes information, but the actual Span-03 state structure has not been released.</p>
    <StateDiagram/>
    <p>Bounded state does not mean unlimited perfect memory. It trades retention of raw history for compression. If the question asks about an event that occurred hours ago, information may have been discarded or corrupted. Long-horizon recall, state drift and rare-event detection are the important tests.</p>
    <History/>
    <MemoryComparison/>
    <p>At the default settings, 1,000 streams hold 8,000 MiB of state, or about 7.81 GiB. If an update reads the entire old state and writes a new one, each frame moves 16 MiB. At five frames per second per stream, that adds up to about 78 GiB of reads and writes per second. Cache hits can reduce the traffic that reaches GPU memory.</p>
    <p>Could we quantize the state? Maybe. FP8 or other vector compression could reduce per-stream VRAM use, but repeatedly quantizing and updating a hidden state may accumulate errors. TurboQuant is relevant as research on vector compression, not proof that it is suitable for this particular model. Keep important accumulators at higher precision until experiments demonstrate otherwise.</p>
   <Improvement title="Compact state pool + mixed precision" detail="Preallocate per-stream slots; test FP8 or vector compression only on state components that tolerate error. Keep sensitive accumulators in higher precision." test="Measure bytes per stream, long-horizon recall and drift over repeated updates."/>
   </Section>
   <Section id="serving" n="05" title="How would I serve many simultaneous streams?">
    <p>Traditional autoregressive LLM serving dynamically batches tokens. A stateful video serving engine could instead form <strong>frame-level batches across independent streams</strong> while preserving the order of frames within each stream. Each active stream maintains its own state, deadline, last processed timestamp and admission status.</p>
    <p>With <Term name="continuous batching"/>, membership can change between launches. A scheduler can choose the earliest deadline among streams whose previous updates have finished.</p>
    <SchedulerDiagram/>
    <p>With four streams and three slots, the first batch takes one frame each from A, B and C. D is still waiting. If the scheduler always starts at A, D could keep missing its turn. Give D priority in the next batch when its frame has the earliest deadline. A second frame from A can join only once the first update has written A’s new state.</p>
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
    <h3 className="text-xl font-medium">How many streams fit on one GPU?</h3>
    <p>For measured throughput F, usable fraction u and per-camera rate r, the compute limit is ⌊Fu/r⌋. Measure F at the intended resolution and batch size. The controls below start with an assumed throughput.</p>
    <Capacity/>
    <p>Take the smallest of the compute limit, free state bytes divided by bytes per stream (rounded down), decoder capacity in streams and the largest load meeting the latency target. With 1 GiB reserved for 8 MiB states, memory limits the default example to 128 streams even if compute allows 160.</p>
    <h3 className="text-xl font-medium">Managing state across workers</h3>
    <p>Allocate one slot per camera and question set. Store the stream ID, model version and last committed frame number alongside the state. Checkpoint those fields together. On migration, stop updates on the old worker, restore the checkpoint and replay later frames in order. Reject duplicate writes by sequence number.</p>
   <Improvement title="Deadline-aware continuous batching + CUDA Graphs" detail="Group independent streams with compatible shapes, keep state GPU-local, and capture stable execution paths where supported." test="Compare aggregate FPS, p95 latency, deadline misses and GPU utilization."/>
   </Section>
   <Section id="optimization" n="06" title="What could improve inference?">
    <div className="overflow-hidden rounded-2xl border border-slate-200">
     <div aria-hidden="true" className="hidden grid-cols-2 bg-slate-100 text-sm font-semibold text-slate-900 sm:grid">
      <span className="px-5 py-3">What Respan showed</span>
      <span className="px-5 py-3">Open questions</span>
     </div>
     <ul className="divide-y divide-slate-200 text-[15px] leading-6">
      {[
       ["Respan says Span-03 uses earlier observations to answer questions.", "For clips with identical final frames but different histories, does it distinguish what happened earlier?"],
       ["Across nine wildlife clips, live counts were correct at 31 of 45 moments. Single-frame counts were correct at 38 of 45.", "Does that gap persist on new cameras? The totals alone cannot explain its cause."],
       ["Respan quotes $0.20 per stream-hour at five frames per second.", "How many streams can one GPU serve within a given latency target? The price alone cannot tell us."],
      ].map(([finding, proposal])=>(
       <li key={finding} className="grid sm:grid-cols-2">
        <p className="px-5 pt-4 pb-2 sm:pb-4">
         <span className="sr-only">What Respan showed. </span>{finding}
        </p>
        <p className="px-5 pb-4 text-slate-950 sm:bg-slate-50 sm:pt-4">
         <strong className="sm:sr-only">Open question. </strong>{proposal}
        </p>
       </li>
      ))}
     </ul>
    </div>
    <p className="text-sm leading-6 text-slate-500">Source · <a className="underline underline-offset-4" href="https://www.respan.ai/blog/introducing-span-3">Respan’s launch demos and pricing</a>. These results do not establish that any proposed change would improve Span-03.</p>
    <h3 className="text-xl font-medium text-slate-950">Four inference experiments</h3>
    <p>I’d profile a prototype first. Respan may already use these techniques. Each test below depends on where the prototype spends time.</p>
    <ul className="grid gap-3 sm:grid-cols-2">
     {[
      ["Batch across cameras", "If the GPU waits for work, group ready frames from different cameras while preserving each camera’s frame order.", "More streams meeting the same deadline."],
      ["Decode video on the GPU", "If CPU decoding delays frames, compare it with NVDEC and GPU resizing.", "Less time from capture to decision at the same load."],
      ["Reuse state buffers", "If allocating memory causes stalls, reserve a reusable slot for each active stream.", "Shorter stalls as cameras connect, within the same memory budget."],
      ["Replay GPU operations", "If CPU launches leave gaps between GPU operations, test CUDA Graphs for repeated batch shapes.", "Lower frame latency including input copies and replay overhead."],
     ].map(([title,test,goal])=>(
      <li key={title} className="rounded-xl border border-slate-200 p-4 text-sm leading-6">
       <h4 className="font-semibold text-slate-950">{title}</h4>
       <p className="mt-2">{test}</p>
       <p className="mt-3 border-t border-slate-100 pt-3"><strong>Goal</strong> · {goal}</p>
      </li>
     ))}
    </ul>
    <details className="space-y-5">
     <summary className="cursor-pointer text-sm font-medium text-slate-800">Benchmark method and additional experiments</summary>
    <p>Replay the same timestamped clips on the same GPU with identical model weights, resolution and frame rate. Change one setting per run. Repeat each trial and compare median and 95th-percentile latency, missed deadlines, dropped frames and event recall. For capacity tests, increase the stream count until the deadline target fails.</p>
    <p>For feature caching, compare full encoding against reuse of unchanged regions. Check accuracy after motion and scene cuts. Test lower precision separately against BF16 over long streams to detect drift.</p>
    <p>Start with data parallelism across cameras. Keep each stream on one worker until queue delay outweighs migration cost. For reusable question embeddings, key the cache by model version, preprocessing settings and exact question text. Two cameras can share the question while keeping separate histories.</p>
    <p>Compare CPU decode and upload against NVDEC with GPU resizing. Then test <Term name="CUDA Graphs"/> for common batch shapes. Separately fuse the gate, activation and state write when profiling shows intermediate memory traffic dominates. Record kernel time and end-to-end time separately.</p>
    <p>For a 30-second clip, sampling 20 quiet seconds at 2 FPS and 10 active seconds at 10 FPS gives 140 frames, versus 150 at a fixed 5 FPS. A 200 ms event can fit entirely between quiet samples. Sweep event duration and onset time before selecting a lower sampling rate.</p>
    <p>A model cascade could route uncertain frames to a larger encoder. Even a confident shortcut must update memory consistently. Compare against an always-on reference after switching back to the full model and measure how long discrepancies persist.</p>
    <p>FlashAttention would matter only if there are attention-heavy blocks; PagedAttention only if the model actually has sizable token KV caches; speculative decoding only if there is an autoregressive decoding stage. Those are <strong>conditional</strong>, not universal, optimizations. A recurrent memory manager could be simpler and more useful than paging token history.</p>
    </details>
   </Section>
   <Section id="experiments" n="07" title="How would we prove any of these ideas?">
    <Results/>
    <h3 className="text-xl font-medium">A reproducible benchmark plan</h3>
    <p>Before claiming a speedup, establish a reproducible BF16 baseline on a specified GPU and dataset. Measure aggregate processed FPS, p50/p95/p99 end-to-end frame latency, active stream count, VRAM per stream, decode time, encoder time, recurrent update time and event-level accuracy. Report both per-stage microbenchmarks and full-system latency.</p>
    <div className="overflow-x-auto rounded-xl border"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-3">Run</th><th className="p-3">Change</th><th className="p-3">What to verify</th></tr></thead><tbody>{[["B0","Baseline","Accuracy, FPS, latency, VRAM"],["B1","Cross-stream batching","Throughput and p95 deadlines"],["B2","Temporal feature reuse","Encoder compute and event recall"],["B3","State quantization","VRAM and long-horizon drift"],["B4","CUDA Graphs / fusion","Kernel overhead and overall latency"],["B5","Adaptive FPS","GPU savings and missed events"]].map(row=><tr className="border-t" key={row[0]}>{row.map(cell=><td key={cell} className="p-3">{cell}</td>)}</tr>)}</tbody></table></div>
    <h3 className="text-xl font-medium">A prototype for DNE Labs</h3>
    <p>I would start with a replay runner, a deadline scheduler and a pool of fixed-size state slots. A trace should connect each input timestamp to its batch, state version and published decision. Add GPU decoding and patch caching behind the same replay interface so every trial sees identical inputs.</p>
    <p>Test FP8 encoder weights first, then NVFP4 dense weights on compatible hardware. Keep recurrent projections and decision heads in BF16 during those runs. Compress persistent state last, then repeat the long-horizon tests across workers with forced migrations.</p>
    <p>Run one change at a time and then evaluate combinations. Use quiet scenes, abrupt motion, occlusions, camera cuts, long idle periods and rare events. A throughput improvement that loses safety-critical events is not a useful win.</p>
   </Section>
   <Section id="reading" n="08" title="Sources, related papers and what remains unknown">
    <p>The first link is Respan’s own announcement. The others are <strong>adjacent research that informs the hypotheses</strong>; none should be read as evidence that Respan implemented the corresponding technique.</p>
    <ul className="space-y-2">{sources.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer" className="text-slate-700 underline decoration-slate-200 underline-offset-4 hover:text-slate-900">{title}</a></li>)}</ul>
    <p>Open questions include the vision backbone, recurrent cell type, hidden-state shape, GPU kernel design, precise quantization, stream scheduler, multi-camera scaling, accuracy over long horizons and whether the published demonstrations reflect typical deployment conditions.</p>
    <div className="rounded-xl border-l-4 border-slate-400 bg-neutral-50 p-5"><strong>The takeaway</strong><p className="mt-2">The interesting research direction is not reverse-engineering secrets from a demo. It is designing and benchmarking a stateful perception serving engine that minimizes redundant visual compute, carefully manages recurrent memory and keeps real-time promises under load. Everything above is a testable hypothesis until code, technical documentation or independent measurements prove more.</p></div>
   </Section>
  </article>
  <footer className="mt-20 border-t pt-7 text-sm text-slate-500"><Link href="/" className="underline underline-offset-4">← Back to portfolio</Link><p className="mt-4">© Krishna Chaudhary · Independent engineering notes · Not affiliated with Respan.</p></footer>
 </div></main>;
}
