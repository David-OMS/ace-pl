"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

import { Icon } from "@/ui/icon";

import { fantasyCopy } from "../copy";

type ShareSquadButtonProps = { teamId: string; teamName: string };

/** Shares the latest scored-gameweek image via the phone share sheet, else opens it. */
export function ShareSquadButton({ teamId, teamName }: ShareSquadButtonProps): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const imageUrl = `/api/fantasy/teams/${teamId}/share-image`;

  async function share(): Promise<void> {
    setBusy(true);
    try {
      const response = await fetch(imageUrl);
      if (!response.ok) throw new Error("image_failed");
      const file = new File([await response.blob()], "ace-ballerz-squad.png", {
        type: "image/png",
      });
      const payload = { files: [file], text: fantasyCopy.shareText(teamName) };
      if (navigator.canShare?.(payload)) await navigator.share(payload);
      else window.open(imageUrl, "_blank", "noopener");
    } catch (error) {
      // Cancelling the share sheet throws AbortError: nothing to do.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        window.open(imageUrl, "_blank", "noopener");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      disabled={busy}
      className="flex min-h-11 w-full items-center justify-center gap-2 border-2 border-line bg-surface font-bold shadow-offset-sm active:translate-0.5 disabled:opacity-60"
    >
      <Icon icon={Share2} size="sm" />
      {busy ? fantasyCopy.shareBusy : fantasyCopy.shareSquad}
    </button>
  );
}
