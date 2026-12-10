import { SignOutButton } from "@repo/auth/components";
import { Button } from "@repo/ui";
import Link from "next/link";

/** Page title, links to the admin pages and sign out. */
export function AdminHeader({ title }: { title: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-2xl font-bold">{title}</h1>
      <nav className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm"><Link href="/">Users</Link></Button>
        <Button asChild variant="ghost" size="sm"><Link href="/games">Games</Link></Button>
        <SignOutButton />
      </nav>
    </div>
  );
}
