import { expect, test } from "bun:test";
import { cleanPartyAction } from "./clean.ts";
import type { ParanoiaState } from "./paranoia.ts";
import { actParty, botParty, createParty, startParty, timeoutParty, viewParty } from "./party.ts";
import { DEFAULT_PARTY, type ParanoiaView, type PartyOpts } from "./party-meta.ts";

const players = (n: number, bot = false) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, bot }));
const game = (n = 4, o: Partial<PartyOpts> = {}, bot = false) => {
  const s = createParty("paranoia", players(n, bot), { ...DEFAULT_PARTY, rounds: 1, ...o }) as ParanoiaState;
  startParty(s, 0);
  return s;
};
const pv = (s: ParanoiaState, id: string) => viewParty(s, id) as ParanoiaView;
const SECRET = "Who here snores?";
/** Spin (the bottle lands on p2) and ask. */
function asked(answer: "text" | "point" = "point") {
  const s = game();
  actParty(s, 0, { type: "spin" }, 0);
  s.target = 2;
  const ev = actParty(s, 0, { type: "ask", text: `  ${SECRET} `, answer }, 0);
  return { s, ev };
}
const logged = (ev: { text: string }[]) => ev.map((e) => e.text).join(" ");

test("paranoia: the asker spins, and the bottle never points back at them", () => {
  for (let k = 0; k < 40; k++) {
    const s = game(3);
    expect(() => actParty(s, 1, { type: "spin" }, 0)).toThrow("isn't your spin");
    actParty(s, 0, { type: "spin" }, 0);
    expect(s.phase).toBe("ask");
    expect([1, 2]).toContain(s.target!);
  }
});

test("paranoia: only the asker and the answerer see the question, and it stays out of the log", () => {
  const { s, ev } = asked();
  expect(pv(s, "p0").question).toBe(SECRET);
  expect(pv(s, "p2").question).toBe(SECRET);
  expect(pv(s, "p1").question).toBe(null);
  expect(pv(s, "someone-watching").question).toBe(null);
  expect(pv(s, "p1").answerType).toBe("point");
  expect(logged(ev)).not.toContain("snores");
});

test("paranoia: a point question is answered by naming another player, for everyone to see", () => {
  const { s } = asked("point");
  expect(() => actParty(s, 1, { type: "pick", target: "p3" }, 0)).toThrow("isn't your question");
  expect(() => actParty(s, 2, { type: "answer", text: "me" }, 0)).toThrow("picking a player");
  expect(() => actParty(s, 2, { type: "pick", target: "p2" }, 0)).toThrow("another player");
  const ev = actParty(s, 2, { type: "pick", target: "p3" }, 0);
  expect(s.phase).toBe("call");
  expect(pv(s, "p1").pointed).toBe("p3");
  expect(logged(ev)).toContain("P3");
});

test("paranoia: a text question is answered in words, for everyone to see", () => {
  const { s } = asked("text");
  expect(() => actParty(s, 2, { type: "pick", target: "p3" }, 0)).toThrow("in words");
  actParty(s, 2, { type: "answer", text: " every  night " }, 0);
  expect(pv(s, "p1").answer).toBe("every night");
  expect(pv(s, "p1").question).toBe(null);
});

test("paranoia: a right call keeps the question secret, a wrong call shows it to everyone", () => {
  const seen = new Set<boolean>();
  for (let k = 0; k < 60; k++) {
    const { s } = asked();
    actParty(s, 2, { type: "pick", target: "p1" }, 0);
    expect(() => actParty(s, 0, { type: "call", side: "heads" }, 0)).toThrow("isn't your coin");
    const ev = actParty(s, 2, { type: "call", side: "heads" }, 0);
    expect(s.phase).toBe("reveal");
    expect(s.revealed).toBe(s.coin !== "heads");
    expect(pv(s, "p1").question).toBe(s.revealed ? SECRET : null);
    expect(logged(ev).includes("snores")).toBe(s.revealed);
    // The two who already knew still see it either way.
    expect(pv(s, "p0").question).toBe(SECRET);
    seen.add(s.revealed);
  }
  expect(seen.size).toBe(2);
});

test("paranoia: timeouts spin and call for you, and skip a turn nobody asked or answered", () => {
  const s = game();
  timeoutParty(s, 0);
  expect(s.phase).toBe("ask");
  timeoutParty(s, 0);
  expect(s.phase).toBe("reveal");
  expect(s.outcome).toContain("didn't ask");

  const a = asked().s;
  expect(logged(timeoutParty(a, 0))).not.toContain("snores");
  expect(a.revealed).toBe(false);
  expect(pv(a, "p1").question).toBe(null);

  const b = asked().s;
  actParty(b, 2, { type: "pick", target: "p1" }, 0);
  timeoutParty(b, 0);
  expect(b.coin).not.toBe(null);
  expect(b.phase).toBe("reveal");
});

test("paranoia: the spinner rotates, everyone spins the set number of times, and nobody scores", () => {
  const s = game(3, { rounds: 2 }, true);
  const askers: number[] = [];
  let now = 0;
  for (let guard = 0; s.phase !== "over" && guard < 500; guard++) {
    if (s.phase === "spin") askers.push(s.asker);
    const b = botParty(s, now);
    if (b && b.at <= (s.ends ?? Infinity)) actParty(s, b.seat, b.action, (now = Math.max(now, b.at)));
    else timeoutParty(s, (now = s.ends ?? now));
  }
  expect(s.phase).toBe("over");
  expect(askers).toEqual([0, 1, 2, 0, 1, 2]);
  expect(pv(s, "p0").rounds).toBe(6);
  expect(s.champ).toBe(null);
  expect(s.players.every((p) => p.score === 0)).toBe(true);
  // Bots don't repeat a question while there are fresh ones.
  expect(new Set(s.asked).size).toBe(s.asked.length);
});

test("paranoia: moves from clients are checked", () => {
  expect(cleanPartyAction({ type: "spin", extra: 1 })).toEqual({ type: "spin" });
  expect(cleanPartyAction({ type: "call", side: "tails" })).toEqual({ type: "call", side: "tails" });
  expect(() => cleanPartyAction({ type: "call", side: "edge" })).toThrow();
  expect(() => cleanPartyAction({ type: "ask", text: "x", answer: "song" })).toThrow();
  expect((cleanPartyAction({ type: "ask", text: "x".repeat(500), answer: "text" }) as { text: string }).text.length).toBe(200);
  const s = game();
  actParty(s, 0, { type: "spin" }, 0);
  actParty(s, 0, { type: "ask", text: "y".repeat(200), answer: "text" }, 0);
  expect(s.question!.length).toBe(140);
  expect(() => actParty(game(), 0, { type: "ask", text: "x", answer: "text" }, 0)).toThrow();
});
