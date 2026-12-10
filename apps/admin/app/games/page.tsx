import { requireAdmin } from "@repo/auth/next";
import { Badge, Button, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@repo/ui";
import Link from "next/link";
import { AdminHeader } from "@/components/admin-header";
import { ConfirmButton } from "@/components/confirm-button";
import { auth } from "@/lib/auth";
import { listGames } from "@/lib/games";
import { endGame } from "./actions";

export default async function Games({ searchParams }: { searchParams: Promise<{ all?: string }> }) {
  await requireAdmin(auth());
  const all = (await searchParams).all === "1";
  const games = await listGames(all);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <AdminHeader title={`${all ? "Latest games" : "Live games"} (${games.length})`} />
      <Button asChild variant="outline" size="sm">
        <Link href={all ? "/games" : "/games?all=1"}>{all ? "Show live only" : "Show ended too"}</Link>
      </Button>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Code</TableHead>
            <TableHead>Table</TableHead>
            <TableHead>Game</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Players</TableHead>
            <TableHead>Opened</TableHead>
            <TableHead>Last move</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {games.map((g) => {
            const live = g.status === "lobby" || g.status === "playing";
            const seated = (g.members ?? []).filter((m) => !m.left);
            const people = seated.filter((m) => !m.bot);
            const bots = seated.length - people.length;
            return (
              <TableRow key={g.code}>
                <TableCell className="font-mono">{g.code}</TableCell>
                <TableCell>{g.name}</TableCell>
                <TableCell>{g.mode}</TableCell>
                <TableCell>
                  <Badge variant={live ? "default" : "secondary"}>{g.status}</Badge>
                  {!g.isPublic && <Badge variant="outline" className="ml-2">private</Badge>}
                </TableCell>
                <TableCell>
                  {people.map((m) => (m.id === g.hostId ? `${m.name} (host)` : m.name)).join(", ") || "Nobody"}
                  {bots > 0 && <span className="text-muted-foreground"> + {bots} {bots === 1 ? "bot" : "bots"}</span>}
                </TableCell>
                <TableCell>{g.createdAt.toLocaleString()}</TableCell>
                <TableCell>{g.updatedAt.toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  {live && (
                    <ConfirmButton
                      label="End game"
                      title={`End ${g.name}?`}
                      description="The table closes for everyone at it right away. Points from rounds already finished are kept. This can't be undone."
                      run={endGame.bind(null, g.code)}
                    />
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {games.length === 0 && <p className="text-sm text-muted-foreground">No games right now.</p>}
    </main>
  );
}
