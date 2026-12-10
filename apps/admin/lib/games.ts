import { db } from "@repo/data";

export type Member = { id: string; name: string; bot: boolean; left?: boolean };

const LIVE = ["lobby", "playing"];

/** Tables, newest activity first: the live ones, or the latest of every status. Private tables included. */
export function listGames(all: boolean) {
  return db.query.room.findMany({
    columns: { code: true, name: true, hostId: true, mode: true, isPublic: true, status: true, createdAt: true, updatedAt: true },
    // Only the members: the full state also holds hands and decks, which this page doesn't need.
    extras: (r, { sql }) => ({ members: sql<Member[] | null>`${r.state}->'members'`.as("members") }),
    where: all ? undefined : (r, { inArray }) => inArray(r.status, LIVE),
    orderBy: (r, { desc }) => desc(r.updatedAt),
    limit: 200,
  });
}

export async function isLive(code: string) {
  const row = await db.query.room.findFirst({ columns: { status: true }, where: (r, { eq }) => eq(r.code, code) });
  return row !== undefined && LIVE.includes(row.status);
}
