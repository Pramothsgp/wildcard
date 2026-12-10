# Session handoff

Branch: `admin-games` (from `main`). Not committed or pushed yet.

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
