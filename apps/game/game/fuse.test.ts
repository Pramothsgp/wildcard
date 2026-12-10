import { expect, test } from "bun:test";
import type { FuseState } from "./fuse.ts";
import { PROMPTS } from "./fuse-prompts.ts";
import { botWord, isWord } from "./fuse-words.ts";
import { actParty, botParty, createParty, startParty, timeoutParty, viewParty } from "./party.ts";
import { DEFAULT_PARTY, type FuseView, type PartyOpts } from "./party-meta.ts";

const players = (n: number, bot = false) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, bot }));
function game(n = 3, o: Partial<PartyOpts> = {}, bot = false) {
  const s = createParty("fuse", players(n, bot), { ...DEFAULT_PARTY, laps: 2, rounds: 1, seconds: 30, ...o }) as FuseState;
  startParty(s, 0);
  s.prompt = "tra";
  return s;
}
const fv = (s: FuseState, id: string) => viewParty(s, id) as FuseView;
const say = (s: FuseState, seat: number, text: string, now = 0) => actParty(s, seat, { type: "guess", text }, now);

test("fuse: the dictionary holds real words, in both spellings, and no junk", () => {
  for (const w of ["contrast", "extravagant", "colour", "color", "the"]) expect([w, isWord(w)]).toEqual([w, true]);
  for (const w of ["aa", "xqzt", "trazzle", "london", "abc"]) expect([w, isWord(w)]).toEqual([w, false]);
});

test("fuse: every prompt has plenty of words, and bots play long ones", () => {
  expect(PROMPTS.length).toBeGreaterThan(300);
  expect(new Set(PROMPTS).size).toBe(PROMPTS.length);
  for (const p of PROMPTS) {
    const w = botWord(p, [], 0);
    expect([p, w !== null && w.includes(p) && w.length >= 7 && isWord(w)]).toEqual([p, true]);
  }
  const first = botWord("tra", [], 0)!;
  expect(botWord("tra", [first], 0)).not.toBe(first);
});

test("fuse: a word must hold the letters, be real, be new, and come from the holder", () => {
  const s = game();
  expect(() => say(s, 1, "contrast")).toThrow("don't have the bomb");
  expect(() => say(s, 0, "house")).toThrow("has to contain TRA");
  expect(() => say(s, 0, "trazzle")).toThrow("Not in the dictionary");
  expect(() => say(s, 0, "extra time")).toThrow("Letters only");
  say(s, 0, "  Contrast ");
  expect(s.turn).toBe(1);
  expect(s.prompt).not.toBe("tra");
  expect(fv(s, "p2").last).toEqual({ id: "p0", word: "contrast" });
  s.prompt = "tra";
  expect(() => say(s, 1, "contrast")).toThrow("has been played");
});

test("fuse: nobody is told when the bomb goes off, and it burns between half the set time and all of it", () => {
  for (let k = 0; k < 50; k++) {
    const s = game(3, { seconds: 20 });
    expect(s.ends!).toBeGreaterThanOrEqual(10_000);
    expect(s.ends!).toBeLessThanOrEqual(20_000);
    expect(fv(s, "p0").ends).toBe(null);
    expect(JSON.stringify(fv(s, "p0"))).not.toContain(String(s.ends));
  }
});

test("fuse: the fuse keeps burning as the bomb is passed, but the next player always gets five seconds", () => {
  const s = game();
  const ends = s.ends!;
  say(s, 0, "contrast", 1000);
  expect(s.ends).toBe(ends);
  s.prompt = "tra";
  say(s, 1, "extra", ends - 100);
  expect(s.ends).toBe(ends + 4900);
});

test("fuse: the bomb costs the holder a life, the next player gets a new one, and the last one in wins", () => {
  const s = game(3, { laps: 1 });
  say(s, 0, "contrast");
  const ev = timeoutParty(s, 40_000);
  expect(ev[0].text).toContain("P1 is out");
  expect(s.lives).toEqual([1, 0, 1]);
  expect(fv(s, "p0").hit).toBe("p1");
  expect(s.turn).toBe(2);
  expect(s.ends!).toBeGreaterThan(40_000);
  timeoutParty(s, 90_000);
  expect(s.phase).toBe("over");
  expect(s.winners).toEqual([0]);
  // One word at +2, and +50 for surviving.
  expect(s.players.map((p) => p.score)).toEqual([52, 0, 0]);
  expect(s.champ).toBe(0);
});

test("fuse: players who are out are skipped, and lives come back each round", () => {
  const s = game(3, { laps: 1, rounds: 2 });
  timeoutParty(s, 40_000);
  expect(s.lives).toEqual([0, 1, 1]);
  s.prompt = "tra";
  say(s, 1, "contrast", 40_000);
  s.prompt = "tra";
  say(s, 2, "extra", 40_000);
  expect(s.turn).toBe(1);
  timeoutParty(s, 200_000);
  expect(s.phase).toBe("reveal");
  timeoutParty(s, 300_000);
  expect(s.phase).toBe("play");
  expect(s.lives).toEqual([1, 1, 1]);
  expect(s.used).toEqual([]);
  expect(s.turn).toBe(1);
});

test("fuse: an all-bot table plays itself to the end with real words", () => {
  const s = game(4, { rounds: 2, seconds: 10 }, true);
  let now = 0;
  const said: string[] = [];
  for (let guard = 0; s.phase !== "over" && guard < 3000; guard++) {
    const b = botParty(s, now);
    if (b && b.at <= (s.ends ?? Infinity)) {
      actParty(s, b.seat, b.action, (now = Math.max(now, b.at)));
      said.push(s.last!.word);
    } else timeoutParty(s, (now = s.ends ?? now));
  }
  expect(s.phase).toBe("over");
  expect(said.length).toBeGreaterThan(5);
  expect(said.every((w) => isWord(w) && w.length >= 7)).toBe(true);
});
