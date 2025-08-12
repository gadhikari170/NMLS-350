
import React, { useEffect, useMemo, useState } from 'react'
import './index.css'

function sample(arr, n) {
  const copy = [...arr]
  const out = []
  const take = Math.min(n, copy.length)
  for (let i=0;i<take;i++) {
    const idx = Math.floor(Math.random()*copy.length)
    out.push(copy.splice(idx,1)[0])
  }
  return out
}

export default function App(){
  const [all, setAll] = useState([])
  const [count, setCount] = useState(80) // you can set up to all (360)
  const [seed, setSeed] = useState(Date.now())

  useEffect(()=>{
    (async () => {
      const res = await fetch('/data/questions.json')
      const data = await res.json()
      setAll(data)
    })()
  }, [])

  const questions = useMemo(()=> sample(all, count), [all, count, seed])

  const [i, setI] = useState(0)
  const [sel, setSel] = useState(null)
  const [locked, setLocked] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState([])
  const [celebrate, setCelebrate] = useState(false)

  useEffect(()=>{ setI(0); setSel(null); setLocked(false); setCorrect(0); setMissed([]) }, [questions])

  const finished = i >= questions.length
  const q = questions[i]
  const progress = finished ? 100 : Math.round((i / questions.length) * 100)

  function submit() {
    if (sel===null || locked) return
    const ok = sel === q.answerIndex
    setLocked(true)
    if (ok) { setCorrect(c=>c+1); pulse() } else { setMissed(m=>[...m, q.id]) }
  }
  function pulse() { setCelebrate(true); setTimeout(()=>setCelebrate(false), 600) }
  function next() { if (!locked) return; setI(x=>x+1); setSel(null); setLocked(false) }
  function newSet() { setSeed(Date.now()) }

  return (
    <div className="px-4 md:px-6">
      <div className="mx-auto max-w-3xl mt-10 mb-8">
        <div className="rounded-3xl border bg-white/90 shadow-sm overflow-hidden">
          <div className="p-6 md:p-8 relative">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">NMLS Federal Law Quiz <span className="ml-1">🧠✨</span></h1>
                <p className="text-slate-600 text-sm md:text-base mt-1">Multiple choice • Explanations • Memory Tips • Scenarios included</p>
              </div>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-slate-800 hover:bg-slate-50" onClick={newSet}>New Random Set 🎲</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <label className="text-slate-600 text-sm"># of Questions (max: {all.length})</label>
                <input type="number" min="5" max={all.length} value={count}
                  onChange={e=>setCount(Math.max(5, Math.min(all.length, Number(e.target.value)||5)))}
                  className="mt-1 w-48 rounded-2xl border border-slate-300 px-4 py-3 text-base" />
                <div className="text-slate-500 text-xs mt-1">Bank size: {all.length}</div>
              </div>
              <div>
                <div className="text-slate-600 text-sm">Score</div>
                <div className="text-2xl font-extrabold">{correct} / {questions.length}</div>
              </div>
            </div>

            {all.length === 0 ? <p className="text-slate-600 mt-6">Loading questions…</p> : (
              <>
                <div className="mt-6">
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-3 bg-slate-900" style={{width: progress + '%'}}/>
                  </div>
                  <div className="text-slate-500 text-sm mt-2">{finished ? 'Complete' : `Question ${i+1} of ${questions.length}`}</div>
                </div>

                {!finished ? (
                  <div className="mt-6">
                    <div className="inline-flex items-center gap-2 text-xs">
                      <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">{q.law}</span>
                      <span className="text-slate-400">ID: {q.id}</span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold mt-2 leading-snug">{q.stem}</h2>

                    <div className="mt-4 space-y-3">
                      {q.choices.map((c, idx) => {
                        const isSel = sel === idx
                        const isCorrect = locked && idx === q.answerIndex
                        const isWrongSel = locked && isSel && idx !== q.answerIndex
                        return (
                          <button key={idx}
                            className={[
                              "w-full text-left rounded-2xl border px-4 md:px-5 py-4 md:py-5 transition",
                              "focus:outline-none focus-visible:ring-4",
                              isSel && !locked ? "ring-4 ring-indigo-300 bg-white" : "",
                              "hover:bg-white/70",
                              isCorrect ? "bg-emerald-50 border-emerald-300" : "",
                              isWrongSel ? "bg-rose-50 border-rose-300" : "",
                            ].join(" ")}
                            disabled={locked}
                            onClick={()=>setSel(idx)}>
                            <div className="flex items-start gap-3">
                              <div className={[
                                "inline-flex items-center justify-center w-7 h-7 rounded-full border mt-0.5",
                                isCorrect ? "bg-emerald-500 text-white border-emerald-500" :
                                isWrongSel ? "bg-rose-500 text-white border-rose-500" :
                                isSel ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300"
                              ].join(" ")}>{String.fromCharCode(65+idx)}</div>
                              <div className="text-base md:text-lg leading-relaxed">{c}</div>
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    {locked && (
                      <div className="mt-4 space-y-3">
                        <div className="rounded-2xl border p-4 bg-white">
                          <div className="font-semibold">{sel===q.answerIndex ? 'Nice! 🎉 Correct' : 'Explanation 📝'}</div>
                          <div className="text-slate-700 mt-1">{q.explanation}</div>
                        </div>
                        {q.tip && (
                          <div className="rounded-2xl border p-4 bg-amber-50 border-amber-200">
                            <div className="font-semibold">Memory Tip 🧠</div>
                            <div className="text-slate-800 mt-1">{q.tip}</div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="sticky bottom-4 mt-6 flex gap-3">
                      <button className="flex-1 md:flex-none md:w-40 inline-flex items-center justify-center px-4 py-3 rounded-2xl bg-slate-900 text-white font-semibold disabled:opacity-50"
                        disabled={sel===null || locked} onClick={submit}>Submit</button>
                      <button className="flex-1 md:flex-none md:w-40 inline-flex items-center justify-center px-4 py-3 rounded-2xl border bg-white font-semibold disabled:opacity-50"
                        disabled={!locked} onClick={next}>Next</button>
                    </div>

                    {celebrate && <div className="pointer-events-none absolute inset-0 animate-ping opacity-20 bg-gradient-to-r from-emerald-300 via-fuchsia-300 to-yellow-300"></div>}
                  </div>
                ) : (
                  <div className="mt-6">
                    <h2 className="text-2xl font-extrabold">Session Complete 🎯</h2>
                    <p className="text-slate-600">Score {correct} / {questions.length} ({Math.round((correct/questions.length)*100)}%)</p>
                    <button className="mt-3 inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white font-semibold" onClick={newSet}>New Random Set 🎲</button>

                    <h3 className="text-lg font-bold mt-5">Review Missed</h3>
                    {missed.length === 0 ? <p className="text-slate-600">Nice! You didn’t miss any.</p> : (
                      <div className="mt-2 space-y-4">
                        {questions.filter(x=>missed.includes(x.id)).map(mq => (
                          <div key={mq.id} className="rounded-2xl border p-4 bg-white">
                            <div className="inline-flex items-center gap-2 text-xs">
                              <span className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">{mq.law}</span>
                              <span className="text-slate-400">ID: {mq.id}</span>
                            </div>
                            <div className="font-semibold mt-1">{mq.stem}</div>
                            <div>Answer: <strong>{mq.choices[mq.answerIndex]}</strong></div>
                            <div className="text-slate-600 mt-1">{mq.explanation}</div>
                            {mq.tip && <div className="text-amber-800 mt-1"><strong>Memory Tip:</strong> {mq.tip}</div>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
