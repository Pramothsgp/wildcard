"use client";

import { authClient } from "@repo/auth/client";
import { ConfirmButton } from "./confirm-button";

/** Ban or unban a user. */
export function BanButton({ userId, banned }: { userId: string; banned: boolean }) {
  return (
    <ConfirmButton
      label={banned ? "Unban" : "Ban"}
      variant={banned ? "outline" : "destructive"}
      title={banned ? "Unban this user?" : "Ban this user?"}
      description={banned
        ? "They will be able to sign in and play again."
        : "They will be signed out and can't sign in or play until you unban them."}
      run={async () => {
        const { error } = banned ? await authClient.admin.unbanUser({ userId }) : await authClient.admin.banUser({ userId });
        return error ? (error.message ?? "Could not update the user.") : null;
      }}
    />
  );
}
