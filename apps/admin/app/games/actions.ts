"use server";

import { requestEnd } from "@repo/data/signals";
import { getSession } from "@repo/auth/next";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { isLive } from "@/lib/games";

/** Force-end a table. Returns an error message, or null once the table is closed. */
export async function endGame(code: string): Promise<string | null> {
  // A server action is a public endpoint: check the role here, not only on the page.
  const session = await getSession(auth());
  if (session?.user.role !== "admin") return "Not allowed.";
  if (typeof code !== "string" || !/^[A-Z0-9]{5}$/.test(code)) return "Unknown game.";
  await requestEnd({ code, by: session.user.id });
  // The game server does the ending. Wait until the table is closed, so a lost request is reported.
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 300));
    if (!(await isLive(code))) {
      revalidatePath("/games");
      return null;
    }
  }
  return "The game server did not answer. Try again in a moment.";
}
