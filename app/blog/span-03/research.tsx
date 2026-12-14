import { Term } from "./term";

function Table({columns,rows}:{columns:string[];rows:string[][]}){
 return <div className="overflow-x-auto rounded-xl border border-slate-200">
  <table className="w-full min-w-[530px] text-left text-sm leading-6 tabular-nums">
   <thead className="bg-slate-50"><tr>{columns.map(c=><th key={c} className="p-3">{c}</th>)}</tr></thead>
   <tbody>{rows.map(row=><tr key={row[0]} className="border-t border-slate-200">{row.map((v,i)=><td key={i} className="p-3">{v}</td>)}</tr>)}</tbody>
  </table>
 </div>
}

export function Evidence(){
 return <>
  <p>On December 7, 2026, <a className="underline" href="https://www.respan.ai/blog/introducing-span-3">Respan introduced Span-03</a>. It accepts a video stream and questions, then returns decisions, counts and heatmaps as the scene changes. Respan says earlier observations inform later answers.</p>
  <p className="text-sm text-slate-500">Select a dotted term to open its definition, worked example and a test.</p>
  <p>I’ll call this a stateful perception model (<Term name="SPM"/>). A recurrent neural network (<Term name="RNN"/>) is one way to implement it. The announcement describes the behavior but leaves the memory mechanism open. Could a fixed-size state preserve enough evidence to answer a question hours later?</p>
  <h3 className="text-xl font-medium">What does a stream cost?</h3>
  <p>Respan quotes $0.20 per hour at five frames per second. At that rate, one camera produces 5 × 3,600 = 18,000 frames per hour. Dividing the quoted price by that volume gives <strong>$11.11 per million frames</strong>. That is an equivalent price at continuous use. It tells us little about hardware cost without the number of cameras sharing a GPU.</p>
  <h3 className="text-xl font-medium">Span-02 and Span-03 serve different workloads</h3>
  <p>The <a className="underline" href="https://huggingface.co/respanai/span-02">Span-02 model card</a> documents the precision of individual components. Transferring those choices to Span-03 would require evidence about its architecture.</p>
  <Table columns={["Property","Span-02","Span-03"]} rows={[
   ["Input","Text and images per request","Video and questions over time"],
   ["Memory","BF16 key–value cache, 131,072-token context","History informs answers. State size unknown."],
   ["Computation","Mixture of experts with NVFP4 experts and FP8 attention","Temporal update and precision undisclosed in the announcement"],
   ["Output","Typed decisions","Decisions, counts, heatmaps"],
   ["What to measure","Requests/s and request latency","Streams meeting deadlines and event recall"],
   ["Access at release","Published weights and engine","Early access sign-up"]
  ]}/>
 </>
}

export function History(){
 return <>
  <h3 className="text-xl font-medium">How much history would we retain?</h3>
  <p>Assume a separate baseline with 256 tokens per frame. At rate r over t seconds the token count is <strong>T = 256rt</strong>. The final column assumes 16 KiB per token, using the layer dimensions in the <Term name="KV cache"/> example.</p>
  <Table columns={["Duration at 5 FPS","Frames","Tokens","Full cache"]} rows={
   [["1 minute",60],["10 minutes",600],["1 hour",3600],["24 hours",86400]].map(([label,seconds])=>{
    const frames=5*Number(seconds);
    return [String(label),frames.toLocaleString("en-US"),(256*frames).toLocaleString("en-US"),(frames/256).toFixed(2)+" GiB"];
   })
  }/>
  <p>For a state with d scalars, b bytes per scalar and N streams, <strong>M = Ndb</strong>. Holding those dimensions fixed makes persistent memory constant in time. A rolling attention window can also bound storage, but it sets an explicit cutoff for directly accessible history.</p>
  <p>Start with <Term name="BF16"/> and vary the number of cameras below. Lowering the bit width through <Term name="quantization"/> changes the payload size and may change the next prediction.</p>
 </>
}

export function Results(){
 return <>
  <h3 className="text-xl font-medium">How did live and single-frame answers compare?</h3>
  <p>In <a className="underline" href="https://www.respan.ai/blog/introducing-span-3">Respan’s wildlife demonstration</a>, nine clips supplied 45 checks at two checks per second. For each task, the gap below equals 100 × (streaming correct − single-frame correct) / 45.</p>
  <Table columns={["Task","Streaming","Single frame","Gap in percentage points"]} rows={[
   ["Species","29/45 · 64.4%","33/45 · 73.3%","−8.9"],
   ["Animal count","31/45 · 68.9%","38/45 · 84.4%","−15.6"]
  ]}/>
  <p>The count gap amounts to seven fewer correct answers. The totals cannot tell us which moments changed or whether a single difficult clip drove the gap. Nearby frames share animals and lighting, so treating all 45 moments as independent would overstate the evidence.</p>
  <p>In a prototype with explicit control over memory, replay identical frames with three policies. Carry state continuously, reset at scene cuts, then reset every frame. Record paired errors per clip and time to recover after an animal leaves. If resets help mostly after cuts, stale state becomes a plausible explanation. Test it on held-out cameras and resample whole clips for uncertainty intervals.</p>
  <h3 className="text-xl font-medium">Long-horizon precision study</h3>
  <p>At 1,000, 10,000, 100,000 and 1,000,000 frames, compare a compressed run with BF16. The last checkpoint is about 55.6 hours at 5 FPS. Measure relative state error ‖ĥₜ − hₜ‖₂ / max(‖hₜ‖₂, 10⁻⁸), decision disagreement and recall against human labels. Agreement with BF16 alone cannot establish accuracy.</p>
 </>
}
