import { FANTASY_PRICE_RULES } from "@/config/fantasy-price-rules";
import { Card } from "@/ui/card";

import { fantasyCopy } from "../copy";
import { formatFantasyPrice } from "../domain/format-fantasy-price";
import type { TransferMonitor, TransferMonitorRow } from "../queries/load-transfer-monitor";

const DEADLINE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

/** Admin: live transfer counts and the price moves they'll trigger at the deadline. */
export function FantasyTransferMonitor({ monitor }: { monitor: TransferMonitor }) {
  const copy = fantasyCopy.monitor;
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-xl uppercase">{copy.title}</h2>
        <p className="text-sm text-muted">
          {copy.rule(
            FANTASY_PRICE_RULES.inPerRise,
            FANTASY_PRICE_RULES.outPerFall,
            FANTASY_PRICE_RULES.maxStepsPerGw / 10,
          )}
          {monitor.deadlineMs
            ? ` ${copy.appliesAt(DEADLINE_FORMAT.format(monitor.deadlineMs))}`
            : ""}
        </p>
      </div>
      <Card className="overflow-x-auto p-0">
        {monitor.rows.length === 0 ? (
          <p className="p-4 text-sm text-muted">{copy.empty}</p>
        ) : (
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b-2 border-line text-left text-xs text-muted">
                <th className="p-2">{copy.player}</th>
                <th className="p-2 text-right">{copy.in}</th>
                <th className="p-2 text-right">{copy.out}</th>
                <th className="p-2 text-right">{copy.price}</th>
                <th className="p-2">{copy.next}</th>
              </tr>
            </thead>
            <tbody>
              {monitor.rows.map((row) => (
                <MonitorRow key={row.playerId} row={row} />
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {monitor.recent.length > 0 ? <RecentChanges monitor={monitor} /> : null}
    </section>
  );
}

function MonitorRow({ row }: { row: TransferMonitorRow }): React.JSX.Element {
  const delta = Number((row.projected - row.price).toFixed(1));
  const tone = delta > 0 ? "text-win" : delta < 0 ? "text-loss" : "";
  const needIn = FANTASY_PRICE_RULES.inPerRise - (row.transfersIn % FANTASY_PRICE_RULES.inPerRise);
  const needOut =
    FANTASY_PRICE_RULES.outPerFall - (row.transfersOut % FANTASY_PRICE_RULES.outPerFall);
  return (
    <tr className="border-b border-line-soft last:border-b-0">
      <td className="p-2 font-bold">
        {row.name} <span className="text-xs text-muted">{row.position}</span>
      </td>
      <td className="p-2 text-right">{row.transfersIn}</td>
      <td className="p-2 text-right">{row.transfersOut}</td>
      <td className="p-2 text-right whitespace-nowrap">
        {formatFantasyPrice(row.price)}
        {delta !== 0 ? (
          <span className={`font-bold ${tone}`}> → {formatFantasyPrice(row.projected)}</span>
        ) : null}
      </td>
      <td className="p-2 text-xs text-muted">{fantasyCopy.monitor.progress(needIn, needOut)}</td>
    </tr>
  );
}

function RecentChanges({ monitor }: { monitor: TransferMonitor }): React.JSX.Element {
  return (
    <Card className="flex flex-col gap-2">
      <p className="text-xs font-bold text-muted">{fantasyCopy.monitor.recentTitle}</p>
      <ul className="flex flex-col gap-1 text-sm">
        {monitor.recent.map((change, index) => (
          <li key={`${change.name}-${index}`} className="flex justify-between gap-2">
            <span className="truncate font-bold">{change.name}</span>
            <span className={change.newPrice > change.oldPrice ? "text-win" : "text-loss"}>
              {formatFantasyPrice(change.oldPrice)} → {formatFantasyPrice(change.newPrice)}
              <span className="text-xs text-muted">
                {" "}
                ({change.transfersIn} in / {change.transfersOut} out)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
