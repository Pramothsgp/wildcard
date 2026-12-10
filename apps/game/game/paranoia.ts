// Paranoia: one player spins the bottle and asks whoever it points at a secret question. The answer is
// public. Then the answerer calls a coin toss: call it right and the question stays secret, call it
// wrong and everyone gets to see it. Nobody scores; it is played for the reveals.
import { randomInt } from "node:crypto";
import type { GameEvent } from "./engine.ts";
import { ANSWERS, QUESTIONS } from "./paranoia-questions.ts";
import { type Base, type BotMove, REVEAL_MS, fail, newBase, pickOne, seatOf } from "./party-core.ts";
import type { CoinSide, ParanoiaView, PartyAction, PartyOpts } from "./party-meta.ts";

export type ParanoiaState = Base & {
  kind: "paranoia";
  phase: ParanoiaView["phase"];
  /** Who spins and asks this turn. */
  asker: number;
  /** Who the bottle points at. */
  target: number | null;
  /** Kept out of the event log, so the history page can't leak a question the coin kept secret. */
  question: string | null;
  answerType: "text" | "point" | null;
  answer: string | null;
  pointed: number | null;
  call: CoinSide | null;
  coin: CoinSide | null;
  revealed: boolean;
  /** When the current phase began, so bots take a moment. */
  since: number;
  /** Questions already asked this match, so bots don't repeat them. */
  asked: string[];
};

const flip = (): CoinSide => (randomInt(2) ? "heads" : "tails");
const name = (s: ParanoiaState, seat: number | null) => (seat === null ? "?" : s.players[seat].name);
/** `opts.rounds` is how many times each player spins. */
const turns = (s: ParanoiaState) => s.opts.rounds * s.players.length;

/** The seat everyone is waiting on, so the room can skip a player who has gone. */
export const waitingOn = (s: ParanoiaState) => (s.phase === "spin" || s.phase === "ask" ? s.asker : s.phase === "answer" || s.phase === "call" ? s.target : null);

export function create(players: { id: string; name: string; bot: boolean }[], opts: PartyOpts): ParanoiaState {
  return {
    ...newBase(players, opts), kind: "paranoia", phase: "reveal", asker: 0, target: null, question: null, answerType: null,
    answer: null, pointed: null, call: null, coin: null, revealed: false, since: 0, asked: [],
  };
}

function step(s: ParanoiaState, phase: ParanoiaState["phase"], now: number, seconds: number) {
  s.phase = phase;
  s.since = now;
  s.ends = now + seconds * 1000;
}

export function start(s: ParanoiaState, now: number): GameEvent[] {
  if (s.phase !== "reveal") fail("Turn already in progress");
  s.round += 1;
  s.asker = (s.round - 1) % s.players.length;
  Object.assign(s, { target: null, question: null, answerType: null, answer: null, pointed: null, call: null, coin: null, revealed: false, outcome: null });
  step(s, "spin", now, s.opts.seconds);
  return [{ kind: "round", text: `Turn ${s.round}: ${name(s, s.asker)} spins the bottle.` }];
}

function spin(s: ParanoiaState, now: number, ev: GameEvent[]) {
  s.target = pickOne(s.players.map((_, i) => i).filter((i) => i !== s.asker))!;
  // Typing takes longer than tapping: asking and answering get twice the time.
  step(s, "ask", now, s.opts.seconds * 2);
  ev.push({ kind: "spin", seat: s.asker, text: `The bottle points at ${name(s, s.target)}. ${name(s, s.asker)} asks them a secret question.` });
}

function answered(s: ParanoiaState, said: string, now: number, ev: GameEvent[]) {
  step(s, "call", now, s.opts.seconds);
  ev.push({ kind: "answer", seat: s.target!, text: `${name(s, s.target)} answers: ${said}. Heads or tails?` });
}

function toss(s: ParanoiaState, call: CoinSide, now: number, ev: GameEvent[]) {
  s.call = call;
  s.coin = flip();
  s.revealed = s.call !== s.coin;
  const text = `${name(s, s.target)} called ${s.call} and it landed ${s.coin}. ${s.revealed ? `The question was: "${s.question}"` : "The question stays secret."}`;
  finish(s, text, now, ev);
}

function finish(s: ParanoiaState, text: string, now: number, ev: GameEvent[]) {
  s.outcome = text;
  ev.push({ kind: "roundOver", text });
  if (s.round >= turns(s)) {
    s.phase = "over";
    s.ends = null;
    ev.push({ kind: "matchOver", text: "That was the last spin. Thanks for playing!" });
  } else step(s, "reveal", now, REVEAL_MS / 1000);
}

export function act(s: ParanoiaState, seat: number, a: PartyAction, now: number): GameEvent[] {
  const ev: GameEvent[] = [];
  if (!s.players[seat]) fail("You are not in this game");
  if (a.type === "spin") {
    if (s.phase !== "spin" || seat !== s.asker) fail("It isn't your spin");
    spin(s, now, ev);
  } else if (a.type === "ask") {
    if (s.phase !== "ask" || seat !== s.asker) fail("It isn't your question to ask");
    const text = a.text.trim().replace(/\s+/g, " ").slice(0, 140);
    if (!text) fail("Type a question");
    s.question = text;
    s.answerType = a.answer;
    s.asked = [...s.asked, text].slice(-QUESTIONS.length);
    step(s, "answer", now, s.opts.seconds * 2);
    ev.push({ kind: "ask", seat, text: `${name(s, seat)} asked ${name(s, s.target)} a secret question. ${name(s, s.target)} answers ${a.answer === "point" ? "by naming a player" : "in their own words"}.` });
  } else if (a.type === "answer" || a.type === "pick") {
    if (s.phase !== "answer" || seat !== s.target) fail("It isn't your question to answer");
    if (a.type === "pick") {
      if (s.answerType !== "point") fail("Answer this one in words");
      const t = seatOf(s, a.target);
      if (t < 0 || t === seat) fail("Pick another player");
      s.pointed = t;
      answered(s, name(s, t), now, ev);
    } else {
      if (s.answerType !== "text") fail("Answer this one by picking a player");
      const text = a.text.trim().replace(/\s+/g, " ").slice(0, 80);
      if (!text) fail("Type an answer");
      s.answer = text;
      answered(s, `"${text}"`, now, ev);
    }
  } else if (a.type === "call") {
    if (s.phase !== "call" || seat !== s.target) fail("It isn't your coin to call");
    toss(s, a.side, now, ev);
  } else fail("That move isn't part of this game");
  return ev;
}

export function timeout(s: ParanoiaState, now: number): GameEvent[] {
  const ev: GameEvent[] = [];
  if (s.phase === "spin") spin(s, now, ev);
  else if (s.phase === "ask") finish(s, `${name(s, s.asker)} didn't ask in time.`, now, ev);
  else if (s.phase === "answer") finish(s, `${name(s, s.target)} didn't answer in time. The question stays secret.`, now, ev);
  else if (s.phase === "call") toss(s, flip(), now, ev);
  else if (s.phase === "reveal") return start(s, now);
  return ev;
}

export function botStep(s: ParanoiaState, now: number): BotMove | null {
  const seat = waitingOn(s);
  if (seat === null || !s.players[seat].bot) return null;
  const at = Math.max(now, s.since + 1500);
  if (s.phase === "spin") return { seat, action: { type: "spin" }, at };
  if (s.phase === "ask") {
    const fresh = QUESTIONS.filter((q) => !s.asked.includes(q.text));
    const q = pickOne(fresh.length ? fresh : QUESTIONS)!;
    return { seat, action: { type: "ask", text: q.text, answer: q.answer }, at: at + 1500 };
  }
  if (s.phase === "answer") {
    const other = pickOne(s.players.filter((_, i) => i !== seat))!;
    return { seat, action: s.answerType === "point" ? { type: "pick", target: other.id } : { type: "answer", text: pickOne(ANSWERS)! }, at: at + 1500 };
  }
  return { seat, action: { type: "call", side: flip() }, at };
}

export function view(s: ParanoiaState, uid: string): ParanoiaView {
  const me = seatOf(s, uid);
  const id = (i: number | null) => (i === null ? null : s.players[i].id);
  // Only the asker and the answerer ever see the question, unless the coin reveals it.
  const knows = me >= 0 && (me === s.asker || me === s.target);
  return {
    kind: "paranoia", phase: s.phase, round: s.round, rounds: turns(s), ends: s.ends, turn: id(waitingOn(s)), done: [], winners: [], gained: {},
    outcome: s.outcome, asker: s.players[s.asker].id, target: id(s.target), answerType: s.answerType,
    question: s.revealed || knows ? s.question : null, revealed: s.revealed, answer: s.answer, pointed: id(s.pointed), call: s.call, coin: s.coin,
  };
}
