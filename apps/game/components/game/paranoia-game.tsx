"use client";
// Paranoia in the room: the bottle in the middle of the table, and the panel that walks the asker and
// the answerer through spin, ask, answer and the coin toss.
import { useEffect, useMemo, useRef, useState } from "react";
import { type AnswerType, QUESTIONS } from "@/game/paranoia-questions";
import type { CoinSide, ParanoiaView } from "@/game/party-meta";
import type { RoomView } from "@/game/protocol";
import { Btn } from "./hud";
import { NextButtons, Panel, TextMove, act, nameOf } from "./party";
import { PartyStage } from "./party-stage";

const STEPS = ["Spin", "Ask", "Answer", "Coin"];
const AT = { spin: 0, ask: 1, answer: 2, call: 3, reveal: 3, over: 3 } as const;
const ASKER: Record<string, string> = { spin: "spinning", ask: "asking", answer: "asked", call: "asked" };
const TARGET: Record<string, string> = { ask: "picked", answer: "answering", call: "calling the coin" };
const card = "rounded-2xl p-3 ring-1";
const point = (id: string) => act({ type: "pick", target: id });

export function ParanoiaGame({ room }: { room: RoomView }) {
  const p = room.party?.kind === "paranoia" ? room.party : null;
  if (!p) return <PartyStage room={room} center={<Bottle target={null} turn={0} />} ring={{ status: () => "" }} />;

  const asking = p.asker === room.you;
  const answering = p.target === room.you;
  const over = p.phase === "reveal" || p.phase === "over";
  const pointing = p.phase === "answer" && answering && p.answerType === "point";
  const others = room.players.filter((x) => x.id !== room.you).map((x) => x.id);
  const seconds = room.partyRules.seconds * (p.phase === "ask" || p.phase === "answer" ? 2 : 1);

  return (
    <>
      <PartyStage
        room={room}
        tense={p.phase === "call"}
        center={<Bottle target={p.target} turn={p.round} />}
        ring={{
          banner: p.phase === "spin" ? `Turn ${p.round}` : over && p.coin ? (p.revealed ? "Revealed!" : "Safe!") : null,
          pickable: pointing ? new Set(others) : undefined,
          picked: p.pointed,
          onPick: point,
          notes: (id) => (id === p.target && p.answer ? [p.answer] : []),
          // No points in this game, so a seat shows its part in the turn (or nothing) in place of a score.
          status: (id) => (id === p.pointed ? "named" : over ? "" : id === p.asker ? ASKER[p.phase] : id === p.target ? TARGET[p.phase] : ""),
        }}
      />
      <Panel room={room} steps={STEPS} at={AT[p.phase]} timer={over ? null : seconds * 1000} unit="Turn"
        hot={!over && p.turn === room.you} title={title(room, p)}>
        {p.phase === "spin" && (asking
          ? <Btn kbd="Enter" onClick={() => act({ type: "spin" })}>Spin the bottle</Btn>
          : <p className="text-sm text-white/70">Whoever the bottle points at gets a secret question.</p>)}
        {p.phase === "ask" && (asking
          ? <AskForm target={nameOf(room, p.target)} />
          : <p className="text-sm text-white/70">{answering ? "Only the two of you will see the question. Your answer is for everyone." : "Only the two of them will see the question. Everyone sees the answer."}</p>)}
        {p.phase !== "spin" && p.phase !== "ask" && !over && <Question room={room} p={p} />}
        {p.phase === "answer" && answering && (p.answerType === "point" ? (
          <>
            <p className="text-sm text-white/70">Tap a player on the table, or here. Everyone will see who you named.</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {others.map((id) => (
                <button key={id} type="button" onClick={() => point(id)} className="rounded-xl bg-white/5 p-2 text-sm font-bold transition hover:bg-white/10">{nameOf(room, id)}</button>
              ))}
            </div>
          </>
        ) : <TextMove max={80} placeholder="Your answer" label="Answer" hint="Everyone will see this." onSend={(text) => act({ type: "answer", text })} />)}
        {p.phase === "call" && (
          <>
            <Answer room={room} p={p} />
            {answering ? (
              <div className="flex flex-wrap items-center gap-2">
                <Btn kbd="h" onClick={() => act({ type: "call", side: "heads" })}>Heads</Btn>
                <Btn kbd="t" onClick={() => act({ type: "call", side: "tails" })}>Tails</Btn>
                <span className="text-xs text-white/55">Call it right and the question stays secret.</span>
              </div>
            ) : <p className="text-sm text-white/70">If {nameOf(room, p.target)} calls the coin wrong, everyone sees the question.</p>}
          </>
        )}
        {over && <Result room={room} p={p} />}
      </Panel>
    </>
  );
}

/** The bottle in the middle of the table. It spins round a few times and stops pointing at the target's seat. */
function Bottle({ target, turn }: { target: string | null; turn: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [deg, setDeg] = useState(0);
  useEffect(() => {
    const seat = target ? document.querySelector(`[data-player="${CSS.escape(target)}"]`) : null;
    if (!ref.current || !seat) return;
    // ponytail: aimed once per spin from where the seat is on screen; a resize mid-turn leaves it slightly off until the next spin.
    const a = ref.current.getBoundingClientRect();
    const b = seat.getBoundingClientRect();
    const aim = (Math.atan2(b.top + b.height / 2 - (a.top + a.height / 2), b.left + b.width / 2 - (a.left + a.width / 2)) * 180) / Math.PI + 90;
    setDeg((d) => Math.ceil(d / 360) * 360 + 1440 + aim);
  }, [target, turn]);
  return (
    <div ref={ref} aria-hidden className="bottle absolute left-1/2 top-[27%] h-[19vmin] w-[6.5vmin]" style={{ transform: `translate(-50%, -50%) rotate(${deg}deg)` }}>
      <svg viewBox="0 0 40 120" className="size-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]">
        <path d="M15 2h10v30c0 8 9 12 9 24v54a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V56c0-12 9-16 9-24z" fill="#2f9e6e" stroke="#bff3d6" strokeOpacity="0.5" strokeWidth="1.5" />
        <rect x="14" y="0" width="12" height="7" rx="2" fill="#e9c46a" />
        <rect x="9" y="66" width="22" height="26" rx="3" fill="#f4f1de" fillOpacity="0.85" />
        <path d="M11 58v50" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** The asker writes the question, picks how it is answered, and can borrow a suggestion. */
function AskForm({ target }: { target: string }) {
  const [text, setText] = useState("");
  const [answer, setAnswer] = useState<AnswerType>("point");
  const [deal, setDeal] = useState(0);
  const ideas = useMemo(() => {
    const pool = QUESTIONS.filter((q) => q.answer === answer);
    return [0, 1, 2].map((k) => pool[(deal * 3 + k) % pool.length].text);
  }, [answer, deal]);
  const pick = "flex-1 rounded-xl px-3 py-2 text-sm font-bold transition";
  return (
    <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) act({ type: "ask", text: text.trim(), answer }); }}>
      <div role="radiogroup" aria-label="How they answer" className="flex gap-2">
        {([["point", "They name a player"], ["text", "They answer in words"]] as const).map(([v, label]) => (
          <button key={v} type="button" role="radio" aria-checked={answer === v} onClick={() => setAnswer(v)}
            className={`${pick} ${answer === v ? "bg-gradient-to-b from-[#f3d27a] to-[#c9973a] text-black" : "bg-white/5 hover:bg-white/10"}`}>{label}</button>
        ))}
      </div>
      <div className="flex gap-2">
        <input autoFocus aria-label={`Your secret question for ${target}`} value={text} maxLength={140} onChange={(e) => setText(e.target.value)}
          placeholder={answer === "point" ? "Who here..." : "Ask anything"} className="min-w-0 flex-1 rounded-xl bg-white/10 px-3 py-2.5 text-lg outline-none focus:ring-2 focus:ring-amber-300" />
        <Btn type="submit" disabled={!text.trim()}>Ask in secret</Btn>
      </div>
      <p className="flex justify-between text-xs text-white/50"><span>Only you and {target} see the question, unless the coin gives it away.</span><span>{text.length}/140</span></p>
      <div className="flex flex-wrap items-center gap-1.5">
        {ideas.map((q) => (
          <button key={q} type="button" onClick={() => setText(q)} className="rounded-full bg-white/5 px-3 py-1 text-left text-xs text-white/80 ring-1 ring-white/10 transition hover:bg-white/10">{q}</button>
        ))}
        <button type="button" onClick={() => setDeal(deal + 1)} className="rounded-full px-3 py-1 text-xs font-bold text-amber-300 hover:underline">More ideas</button>
      </div>
    </form>
  );
}

/** The question for the two who may see it; everyone else is told it is hidden. */
function Question({ room, p }: { room: RoomView; p: ParanoiaView }) {
  if (p.question === null) {
    return <p className={`${card} bg-white/5 text-sm text-white/70 ring-white/10`}>🤫 {nameOf(room, p.asker)} asked {nameOf(room, p.target)} a secret question. {p.answerType === "point" ? "The answer is one of you." : "The answer comes in words."}</p>;
  }
  return (
    <div className={`${card} bg-amber-300/10 ring-amber-300/30`}>
      <p className="text-xs uppercase tracking-widest text-white/60">Secret question · only {p.asker === room.you ? `you and ${nameOf(room, p.target)}` : `${nameOf(room, p.asker)} and you`} can see it</p>
      <p className="text-xl font-black text-amber-100">{p.question}</p>
    </div>
  );
}

const said = (room: RoomView, p: ParanoiaView) => (p.pointed ? nameOf(room, p.pointed) : p.answer ? `“${p.answer}”` : null);

function Answer({ room, p }: { room: RoomView; p: ParanoiaView }) {
  return (
    <div className={`${card} bg-sky-400/15 text-center ring-sky-300/40`}>
      <p className="text-xs uppercase tracking-widest text-white/60">{nameOf(room, p.target)} answered</p>
      <p className="text-2xl font-black text-sky-50">{said(room, p)}</p>
    </div>
  );
}

const SIDE: Record<CoinSide, string> = { heads: "Heads", tails: "Tails" };

/** The coin lands, then the question is shown or kept back. The outcome waits for the coin to settle. */
function Result({ room, p }: { room: RoomView; p: ParanoiaView }) {
  return (
    <div className="space-y-3">
      {p.coin ? (
        <>
          {said(room, p) && <Answer room={room} p={p} />}
          <div className="flex items-center justify-center gap-4">
            <span key={p.round} className={`coin grid size-16 place-items-center rounded-full text-xl font-black text-[#3a2a08] ${p.coin === "heads" ? "bg-gradient-to-b from-[#f7e3a1] to-[#c9973a]" : "bg-gradient-to-b from-[#e5e7eb] to-[#8b93a1]"}`}>{SIDE[p.coin].slice(0, 1)}</span>
            <p className="after-coin text-sm text-white/75">{nameOf(room, p.target)} called <b>{SIDE[p.call!]}</b>.<br />It landed <b>{SIDE[p.coin]}</b>.</p>
          </div>
          <div className={`after-coin ${card} text-center ${p.revealed ? "bg-red-500/15 ring-red-400/40" : "bg-emerald-500/15 ring-emerald-300/40"}`}>
            <p className="text-xs uppercase tracking-widest text-white/60">{p.revealed ? "The question was" : "The question stays secret"}</p>
            <p className="text-xl font-black">{p.revealed ? p.question : p.question ? `Only you two know: ${p.question}` : "You'll never know."}</p>
          </div>
        </>
      ) : <p className={`result-pop ${card} bg-white/5 text-center text-lg font-bold ring-white/10`}>{p.outcome}</p>}
      <NextButtons room={room} wait="Next spin in a few seconds" />
    </div>
  );
}

function title(room: RoomView, p: ParanoiaView) {
  const asker = nameOf(room, p.asker);
  const target = nameOf(room, p.target);
  const mine = p.turn === room.you;
  if (p.phase === "spin") return mine ? "Your turn: spin the bottle" : `${asker} is about to spin...`;
  if (p.phase === "ask") return mine ? `It's ${target}! Ask them anything` : p.target === room.you ? `It's you! ${asker} is writing your question...` : `It's ${target}! ${asker} is writing a question...`;
  if (p.phase === "answer") return mine ? "Answer out loud" : `${target} is answering...`;
  if (p.phase === "call") return mine ? "Heads or tails?" : `${target} calls the coin...`;
  return p.phase === "over" ? "That's the last spin" : `Turn ${p.round} result`;
}
