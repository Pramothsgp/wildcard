"use client";

import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@repo/ui";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** A button that asks first in our own dialog. `run` returns an error message to show there, or null. */
export function ConfirmButton({ label, title, description, variant = "destructive", run }: {
  label: string;
  title: string;
  description: string;
  variant?: "destructive" | "outline";
  run: () => Promise<string | null>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply() {
    setPending(true);
    setError(null);
    const err = await run().catch(() => "Something went wrong. Try again.");
    setPending(false);
    if (err) return setError(err);
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button size="sm" variant={variant} disabled={pending} onClick={() => { setError(null); setOpen(true); }}>
        {label}
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button variant="outline" disabled={pending} onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant={variant === "outline" ? "default" : "destructive"} disabled={pending} onClick={apply}>
              {pending ? "Saving..." : label}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
