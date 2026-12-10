// Messages from one service to another over Postgres LISTEN/NOTIFY, so services that already
// share the database need no extra URL or secret to talk to each other.
import { Client } from "pg";
import { pool } from "./client.ts";

const CHANNEL = "room_end";

/** `by` is the admin's user id, kept in the room's event log. */
export type EndRequest = { code: string; by: string };

/** Admin app: ask the game server to end a table. */
export async function requestEnd(req: EndRequest) {
  await pool.query("select pg_notify($1, $2)", [CHANNEL, JSON.stringify(req)]);
}

/** Game server: run `handler` for each end request. Reconnects for as long as the process runs. */
export function onEndRequest(handler: (req: EndRequest) => void) {
  // ponytail: a request sent while the listener is reconnecting is lost. The admin page waits for
  // the room to close and says so when it doesn't; a requests table would make it durable.
  const listen = () => {
    const client = new Client({ connectionString: process.env.DATABASE_URL, keepAlive: true });
    let done = false;
    const retry = (err?: unknown) => {
      if (done) return;
      done = true;
      if (err) console.error("signals: listener lost, reconnecting", err);
      client.end().catch(() => {});
      setTimeout(listen, 2000).unref();
    };
    client.on("error", retry);
    client.on("end", () => retry());
    client.on("notification", (m) => {
      try {
        const req = JSON.parse(m.payload ?? "");
        if (typeof req?.code === "string" && typeof req?.by === "string") handler({ code: req.code, by: req.by });
      } catch (err) {
        console.error("signals: bad end request", err);
      }
    });
    client.connect().then(() => client.query(`LISTEN ${CHANNEL}`)).catch(retry);
  };
  listen();
}
