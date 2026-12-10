# Session handoff

Branch: `short-fuse` (from `main`). Committed, not pushed.

## Done on this branch
- New game Short Fuse at `/fuse`. Engine in `apps/game/game/fuse.ts`, dictionary in `fuse-words.ts`, prompts in `fuse-prompts.ts`, screen in `components/game/fuse-game.tsx`, tests in `fuse.test.ts`.
- A turn: the holder is shown 2 or 3 letters and types a word containing them to pass the bomb on. The bomb burns for a random time between half of "Longest fuse" and all of it, and keeps burning as it is passed; whoever is handed it gets at least 5 seconds. When it goes off the holder loses a life. Last player in wins the round.
- The fuse is hidden: the view sends `ends: null` while playing, so no screen knows when the bomb goes off.
- Dictionary: new dependency `wordlist-english` 1.2.1 (MIT, packages the SCOWL lists). Grades 10 to 60 in every dialect are accepted (about 79,500 words, 3 letters or more, no names). Bots play words of 7+ letters from grades 35 to 55 that every dialect shares, minus a short blocklist.
- Options reuse existing fields: `laps` is lives, `seconds` is the longest fuse, `rounds` is rounds. A word is sent with the existing `guess` action.
- Scoring: +2 a word, +50 for the last player in, +100 for the match on the leaderboard.
- The blast is drawn on a canvas over the stage (`components/game/blast.ts`): flash, shockwaves, fireball, smoke, sparks, shards, embers. With it come a synthesized boom (`boomSound` in `sound.ts`), a stage shake and a jolt for the player it went off on. The new bomb sits above the canvas so smoke never hides the next letters. With reduced motion on, only the sound plays.

## Open
- The prompt list is fixed and was worked out once from the dictionary. Work it out again if the dictionary changes.
- A rejected word shows as the usual red error toast, not next to the input.
- People can type any dictionary word, rude ones included; only bots are filtered.
- No difficulty setting: every table gets the same mix of 2- and 3-letter prompts.
- `rooms.ts` and `hud.tsx` are still over the 500-line limit.

## Earlier: paranoia-game

Merged to `main` with the admin work (PR 13).

## Done on this branch
- New game Paranoia at `/paranoia`. Engine in `apps/game/game/paranoia.ts`, suggested questions and bot answers in `paranoia-questions.ts`, screen in `components/game/paranoia-game.tsx`, tests in `paranoia.test.ts`.
- A turn: the spinner spins the bottle, writes a secret question for whoever it points at and picks the answer type (in words, or naming a player). The answer is public. The answerer calls the coin: right keeps the question secret, wrong shows it to everyone.
- The question never goes into the event log unless the coin reveals it, so the history page can't leak it. Only the asker's and answerer's views carry it.
- No points. `GAMES[kind].points` is null for Paranoia, and that hides stats, achievements, the leaderboard link and page, and the Scores tab. `playParty` writes no results when the game has no champion.
- "Rounds" means spins per player for Paranoia; turns = rounds x players. Timeouts: spin and coin call are done for the player, ask and answer skip the turn.
- `PARTY_KINDS` in `party-meta.ts` is the list of party games; the store and the big-table test use it.
- Shared pieces: `PartyStage` takes a `center` (the bottle), tokens carry `data-player`, `Panel` takes a `unit`, `TextMove` a `max`, and `NextButtons` is split out of `RoundEnd`.

## Open
- The name "Paranoia" is also the name of a published tabletop role-playing game. Ours is the folk party game, but nobody has checked the name with Legal.
- Questions and answers are free text between players, limited only by length, like chat.
- The bottle is aimed once per spin; resizing the window mid-turn leaves it slightly off until the next spin.
- A skipped answer keeps the question secret, so a player can dodge a question by letting the clock run out.
- `rooms.ts` (535) and `hud.tsx` (517) are over the 500-line limit.

## Earlier: admin-games

Branch: `admin-games` (from `main`). Committed, not pushed.

## Done on this branch
- Admin site has a Games page (`apps/admin/app/games`): every live table, private ones too, with players and status, and "Show ended too" for the latest 200 of any status. Each live table has an End game button.
- Ending goes over Postgres LISTEN/NOTIFY (`packages/data/signals.ts`), because the admin app and the game server are separate processes that only share the database. The game server listens (`server.ts`) and calls `rooms.adminEnd`. The admin action waits up to 3s for the room to close and shows an error if it doesn't.
- A room that is live in the database but not held by the game server (left by a failed save) is closed straight in the database.
- `ConfirmButton` (`apps/admin/components/confirm-button.tsx`) is the shared ask-first button; `BanButton` uses it.

## Open
- Banning a user doesn't drop a WebSocket they already have open: the ban is only checked when the socket connects.
- The pool in `packages/data/client.ts` has no `error` handler, so a dropped idle connection is logged as an uncaught exception.
- `rooms.ts` is over the 500-line limit (was 522 before this branch).
- The admin has no kick-one-player, edit-settings or delete-history controls yet.

## Earlier: party-games

## Done on this branch
- Two new games next to Wildcard: Imposter and Night Village. Engines in `apps/game/game/imposter.ts` and `village.ts`, shared bits in `party-core.ts`, client-safe names/options/views in `party-meta.ts`, dispatch in `party.ts`. Bots play both.
- Routes: `/` lists the games. Each game has `/<game>` (stats, achievements, create/join, top players), `/<game>/room/<code>`, `/<game>/leaderboard`, `/<game>/history`, `/<game>/history/<code>`. Stats, leaderboards and history are filtered per game by `room.mode` (party rooms store their kind there). Old `/room/<code>` links redirect.
- The game of a table is fixed when it opens (it is in the URL); the server ignores later changes to it.
- Party games use `components/game/party-stage.tsx` (spotlit room for Imposter, night/day village for Night Village) and `party.tsx` (panel, lobby options, rules), not the 3D table.
- Up to 20 players in every game. Wildcard adds decks as needed; wolves and imposters scale with the table.
- WebSocket moved from `/ws` to `/api/ws` (see LESSONS.md).
- `rooms.ts` split: input cleaning in `clean.ts`, per-player view in `view.ts`.
- Each game has its own wording (`game/copy.ts`): button labels, lobby text, empty states, leaderboard titles. Game pages open with a hero and "how it plays" steps.
- Party UI: `imposter-game.tsx` and `village-game.tsx`. You vote or pick by tapping players on the stage; Imposter clues sit under each player; Night Village shows a role card each round. Round results have a personal headline and the points each player earned.
- Dev note: on a cold dev server the browser test tool can trigger a reload loop (it injects an inline style, Next logs the hydration warning into `.next`, which rebuilds). It stops once routes are compiled; real browsers aren't affected.

## Open
- An away player's clue turn in Imposter is skipped after 3s; away voters still hold the vote until its clock runs out.
- Players who are out in Night Village can still chat (honour system).
- If every human goes offline the game pauses, but a party phase clock that ran out meanwhile ends that phase as soon as someone returns.
- Avengers, Power Rangers and real-person themes are still blocked until Legal confirms rights.
- `scene.ts` (493 lines) and `hud.tsx` (483) are close to the 500-line limit.
- `achievementsFor` scans `game_event` without an index on (actor_id, kind).

## Earlier: themes-v2

Branch: `themes-v2` (from `dynasty-themes`, which is committed). Not yet committed or pushed.
