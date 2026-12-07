"use client";

import { Bell, BellOff, BellRing } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { publicEnv } from "@/lib/env/public-env";
import { Icon } from "@/ui/icon";

import { removePushSubscription, savePushSubscription } from "../actions/save-push-subscription";
import { notificationsCopy } from "../copy";
import { readPushState, subscribePush, unsubscribePush, type PushState } from "./push-client";

const VAPID_KEY = publicEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

/** Header bell: opt this browser in/out of fantasy deadline push reminders. */
export function DeadlineBell(): React.JSX.Element | null {
  const [state, setState] = useState<PushState>("unknown");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    void readPushState(VAPID_KEY).then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!VAPID_KEY || state === "unknown" || state === "unsupported") return null;

  function toggle(): void {
    if (!VAPID_KEY) return;
    const key = VAPID_KEY;
    startTransition(async () => {
      if (state === "on") {
        const endpoint = await unsubscribePush();
        if (endpoint) await removePushSubscription(endpoint);
        setState("off");
        return;
      }
      const subscription = await subscribePush(key);
      if (subscription === "denied") return setState("denied");
      const saved = subscription ? await savePushSubscription(subscription) : null;
      setState(saved?.ok ? "on" : "off");
    });
  }

  const { label, icon } = bellLook(state);
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending || state === "denied"}
      aria-label={label}
      aria-pressed={state === "on"}
      title={label}
      className={`inline-flex size-9 items-center justify-center border-2 border-line disabled:opacity-50 ${
        state === "on" ? "bg-accent text-on-accent" : "bg-surface"
      }`}
    >
      <Icon icon={icon} size="md" />
    </button>
  );
}

function bellLook(state: PushState): { label: string; icon: typeof Bell } {
  if (state === "on") return { label: notificationsCopy.disable, icon: BellRing };
  if (state === "denied") return { label: notificationsCopy.blocked, icon: BellOff };
  return { label: notificationsCopy.enable, icon: Bell };
}
