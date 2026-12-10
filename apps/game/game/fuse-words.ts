// Short Fuse: the dictionary. Server only: it reads the word lists from disk the first time it is needed.
// Words from the wordlist-english package (MIT), which packages SCOWL (wordlist.aspell.net,
// Copyright 2000-2016 Kevin Atkinson; the full notice is the package's Copyright file).
// SCOWL grades words from 10 (everyday) to 70 (bizarre). We accept up to 60, which is about what a desk
// dictionary holds, in every spelling (British, American, Canadian, Australian). No names, no abbreviations.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const GRADES = [10, 20, 35, 40, 50, 55, 60];
const DIALECTS = ["english", "american", "australian", "british", "canadian"];
/** Bots show off: they play longer words from the less common grades, but only ones every dialect shares. */
const BOT_GRADES = [35, 40, 50, 55];
const BOT_MIN_LENGTH = 7;

let all: Set<string> | undefined;
let tough: string[] | undefined;

function load() {
  const dir = path.dirname(createRequire(import.meta.url).resolve("wordlist-english/package.json"));
  const set = new Set<string>();
  const hard = new Set<string>();
  for (const grade of GRADES) {
    for (const dialect of DIALECTS) {
      for (const w of JSON.parse(readFileSync(path.join(dir, `${dialect}-words-${grade}.json`), "utf8")) as string[]) {
        if (!/^[a-z]{3,}$/.test(w)) continue;
        set.add(w);
        if (dialect === "english" && BOT_GRADES.includes(grade) && w.length >= BOT_MIN_LENGTH && !NOT_FOR_BOTS.test(w)) hard.add(w);
      }
    }
  }
  all = set;
  tough = [...hard];
}

// ponytail: a short list of word parts bots must never play. People can type any dictionary word, as
// they can in chat; this only stops the server itself from saying something ugly.
const NOT_FOR_BOTS = /ass|bitch|cock|coon|crap|cunt|damn|dick|dyke|fag|fuck|gook|hell|homo|jew|kike|nazi|nig|piss|porn|pric|puss|rape|sex|shit|slut|spic|tit|turd|twat|wank|whor/;

export function isWord(w: string) {
  if (!all) load();
  return all!.has(w);
}

/** A word a bot can play: holds the letters and isn't used yet. Scans from `from`, so picks vary. */
export function botWord(prompt: string, used: string[], from: number): string | null {
  if (!tough) load();
  const list = tough!;
  for (let k = 0; k < list.length; k++) {
    const w = list[(from + k) % list.length];
    if (w.includes(prompt) && !used.includes(w)) return w;
  }
  return null;
}
