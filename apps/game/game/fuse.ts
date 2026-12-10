// Short Fuse: a bomb with a hidden fuse goes round the table. On your turn, type a word that contains
// the letters shown to pass it on. Whoever holds it when it goes off loses a life; last one in wins.
import { randomInt } from "node:crypto";
import type { GameEvent } from "./engine.ts";
import { PROMPTS } from "./fuse-prompts.ts";
import { botWord, isWord } from "./fuse-words.ts";
import { type Base, type BotMove, closeRound, fail, newBase, pickOne } from "./party-core.ts";
import type { FuseView, PartyAction, PartyOpts } from "./party-meta.ts";

export type FuseState = Base & {
  kind: "fuse";
  phase: FuseView["phase"];
  /** Who holds the bomb. */
  turn: number;
  /** The letters the next word has to contain. */
  prompt: string;
  lives: number[];
  /** Words played this round: none can be played twice. */
  used: string[];
  /** Words each seat has played this round. */
  played: number[];
  last: { seat: number; word: string } | null;
  /** Bombs that have gone off this match, so screens know when to flash. */
  booms: number;
  /** Who the last bomb went off on. */
  hit: number | null;
  /** When the holder got the bomb. */
  since: number;
};

/** Whoever is handed the bomb gets at least this long, however little fuse is left. */
const MIN_HOLD = 5000;
const WORD_POINTS = 2;
const WIN_POINTS = 50;

const alive = (s: FuseState) => s.lives.flatMap((l, i) => (l > 0 ? [i] : []));
function nextAlive(s: FuseState) {
  const n = s.players.length;
  for (let k = 1; k <= n; k++) if (s.lives[(s.turn + k) % n] > 0) return (s.turn + k) % n;
  return s.turn;
}

export function create(players: { id: string; name: string; bot: boolean }[], opts: PartyOpts): FuseState {
  return { ...newBase(players, opts), kind: "fuse", phase: "reveal", turn: 0, prompt: "", lives: [], used: [], played: [], last: null, booms: 0, hit: null, since: 0 };
}

/** A new bomb: the fuse burns for somewhere between half of `opts.seconds` and all of it. Nobody is told how long. */
function light(s: FuseState, now: number) {
  const max = s.opts.seconds * 1000;
  s.ends = now + Math.max(MIN_HOLD, max / 2 + randomInt(max / 2 + 1));
  s.prompt = pickOne(PROMPTS)!;
  s.since = now;
}

export function start(s: FuseState, now: number): GameEvent[] {
  if (s.phase !== "reveal") fail("Round already in progress");
  s.round += 1;
  const n = s.players.length;
  Object.assign(s, { phase: "play", turn: (s.round - 1) % n, lives: Array(n).fill(s.opts.laps), used: [], played: Array(n).fill(0), last: null, hit: null, gained: [], winners: [], outcome: null });
  light(s, now);
  return [{ kind: "round", text: `Round ${s.round}: ${s.players[s.turn].name} holds the bomb. Words must contain ${s.prompt.toUpperCase()}.` }];
}

export function act(s: FuseState, seat: number, a: PartyAction, now: number): GameEvent[] {
  const me = s.players[seat] ?? fail("You are not in this game");
  if (a.type !== "guess") return fail("That move isn't part of this game");
  if (s.phase !== "play" || s.turn !== seat) fail("You don't have the bomb");
  const word = a.text.trim().toLowerCase();
  const letters = s.prompt.toUpperCase();
  if (!/^[a-z]+$/.test(word)) fail("Letters only, one word");
  if (!word.includes(s.prompt)) fail(`It has to contain ${letters}`);
  if (s.used.includes(word)) fail("That word has been played");
  if (!isWord(word)) fail("Not in the dictionary");
  s.used.push(word);
  s.played[seat] += 1;
  s.last = { seat, word };
  s.turn = nextAlive(s);
  s.prompt = pickOne(PROMPTS.filter((p) => p !== s.prompt))!;
  s.since = now;
  s.ends = Math.max(s.ends ?? 0, now + MIN_HOLD);
  return [{ kind: "word", seat, text: `${me.name}: ${word} (${letters})` }];
}

/** The fuse ran out: the holder loses a life. One player left ends the round. */
export function timeout(s: FuseState, now: number): GameEvent[] {
  if (s.phase === "reveal") return start(s, now);
  if (s.phase !== "play") return [];
  const ev: GameEvent[] = [];
  const seat = s.turn;
  s.lives[seat] -= 1;
  s.booms += 1;
  s.hit = seat;
  const left = s.lives[seat];
  ev.push({ kind: "boom", seat, text: `Boom! ${s.players[seat].name} ${left > 0 ? `has ${left} ${left === 1 ? "life" : "lives"} left` : "is out"}.` });
  const still = alive(s);
  if (still.length <= 1) {
    const winner = still[0] ?? seat;
    const gained = s.played.map((w, i) => w * WORD_POINTS + (i === winner ? WIN_POINTS : 0));
    closeRound(s, gained, `${s.players[winner].name} is the last one standing and wins round ${s.round}.`, now, ev);
    // closeRound names the top scorer of the round first; the round's winner is whoever survived.
    s.winners = [winner];
  } else {
    s.turn = nextAlive(s);
    light(s, now);
  }
  return ev;
}

export function botStep(s: FuseState, now: number): BotMove | null {
  if (s.phase !== "play" || !s.players[s.turn].bot) return null;
  const word = botWord(s.prompt, s.used, randomInt(1 << 18));
  // Bots take a few seconds, so the bomb sometimes goes off on them too.
  return word ? { seat: s.turn, action: { type: "guess", text: word }, at: Math.max(now, s.since + 2000 + randomInt(4000)) } : null;
}

export function view(s: FuseState, _uid: string): FuseView {
  const id = (i: number | null) => (i === null ? null : s.players[i].id);
  const playing = s.phase === "play";
  return {
    kind: "fuse", phase: s.phase, round: s.round, rounds: s.opts.rounds,
    // The fuse is hidden: nobody's screen is told when the bomb goes off.
    ends: playing ? null : s.ends,
    turn: playing ? id(s.turn) : null, done: [], winners: s.winners.map((i) => s.players[i].id), outcome: s.outcome,
    gained: Object.fromEntries(s.gained.map((g, i) => [s.players[i].id, g])),
    prompt: s.prompt.toUpperCase(), lives: Object.fromEntries(s.lives.map((l, i) => [s.players[i].id, l])), maxLives: s.opts.laps,
    last: s.last && { id: s.players[s.last.seat].id, word: s.last.word }, words: s.used.length, booms: s.booms, hit: id(s.hit),
  };
}
