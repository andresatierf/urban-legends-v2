import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { Redirect } from "expo-router";
import { type ReactNode, type Ref, useState } from "react";
import { ScrollView, Text, type View } from "react-native";
import { formatInstant } from "../../../competition/format";
import { useCompetition } from "../../../competition/SelectedCompetitionProvider";
import { Badge } from "../../../components/Badge";
import { ButtonLink } from "../../../components/Button";
import { useHeldPage } from "../../../components/heldPage";
import { ListEmpty, ListRow, RowList, RowMeta, RowSection } from "../../../components/ListRow";
import { Loading } from "../../../components/Loading";
import { ShowMore, useShownRows } from "../../../components/ShowMore";
import { ENTRY_STATUS_LABEL, ENTRY_STATUS_TONE } from "../../../entries/EntryParts";

type Page = FunctionReturnType<typeof api.entries.listForTeam>;
type Row = Page["rows"][number];

const PAGE_SIZE = 10;
// The server's cap on one read (ENTRY_LIST_MAX): the open sections are read whole.
const OPEN_MAX = 100;

const isDone = (row: Row) => row.status === "approved" || row.status === "rejected";
const newestFirst = (a: Row, b: Row) => b.occurredAt - a.occurredAt;

// The viewer's Team's Entries, grouped by status (docs/design/screens.md#lists):
// Needs your part, Waiting for review, then Done, the only paged section. The
// tab shows only for a Player or Captain; listForTeam refuses anyone without a
// live Team, so a viewer who has none is sent Home before it is read.
export default function Entries() {
  const competition = useCompetition();
  const viewer = useQuery(api.users.viewer, { competitionId: competition._id });

  if (viewer === undefined) return <Loading />;
  if (!("teamId" in viewer)) return <Redirect href="/" />;
  return <TeamEntries userId={viewer.user._id} />;
}

// The open sections, read whole, and the paged read Done comes from; undefined while loading.
function useEntryGroups(userId: Id<"users">, limit: number) {
  const { _id: competitionId } = useCompetition();
  const open = (filter: "incomplete" | "pending") => ({ competitionId, filter, limit: OPEN_MAX });
  const incomplete = useQuery(api.entries.listForTeam, open("incomplete"));
  const pending = useQuery(api.entries.listForTeam, open("pending"));
  // Done is the newest-first page of every Entry, less the open ones above it.
  const all = useHeldPage(
    useQuery(api.entries.listForTeam, { competitionId, filter: "all", limit }),
  );
  const done = useShownRows(all, (page) => page.rows.filter(isDone));
  if (incomplete === undefined || pending === undefined || all === undefined) return undefined;

  const waitsOnViewer = (row: Row) =>
    row.roster.some((member) => member.userId === userId && !member.fulfilled);
  return {
    needsYou: incomplete.rows.filter(waitsOnViewer),
    waiting: [...incomplete.rows.filter((row) => !waitsOnViewer(row)), ...pending.rows].sort(
      newestFirst,
    ),
    done: all.rows.filter(isDone),
    shown: done,
    hasMore: all.hasMore,
  };
}

function TeamEntries({ userId }: { userId: Id<"users"> }) {
  const competition = useCompetition();
  const [limit, setLimit] = useState(PAGE_SIZE);
  const groups = useEntryGroups(userId, limit);

  if (groups === undefined) return <Loading />;
  const none = groups.needsYou.length + groups.waiting.length + groups.done.length === 0;

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-6 p-4">
      {competition.status === "active" && (
        <ButtonLink href="/entries/new" label={m["entry.record"]()} variant="default" />
      )}
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {m["competition.timesIn"]({ timezone: competition.timezone })}
      </Text>
      {none && <ListEmpty sentence={m["entry.none"]()} />}
      <EntrySection title={m["entry.group.needsYourPart"]()} rows={groups.needsYou} needsYou />
      <EntrySection title={m["entry.group.waiting"]()} rows={groups.waiting} />
      <EntrySection
        title={m["entry.group.done"]()}
        rows={groups.done}
        rowRef={groups.shown.rowRef}
        kept={groups.hasMore}
      >
        <ShowMore
          rows={groups.shown}
          hasMore={groups.hasMore}
          label={m["list.showMore"]()}
          onPress={() => setLimit((current) => current + PAGE_SIZE)}
        />
      </EntrySection>
    </ScrollView>
  );
}

// One status section; an empty one is left out, unless `kept` while more may load into it.
function EntrySection({
  title,
  rows,
  needsYou = false,
  kept = false,
  rowRef,
  children,
}: {
  title: string;
  rows: Row[];
  needsYou?: boolean;
  kept?: boolean;
  rowRef?: (index: number) => Ref<View | null> | undefined;
  children?: ReactNode;
}) {
  const { timezone } = useCompetition();
  if (rows.length === 0 && !kept) return null;
  return (
    <RowSection title={title}>
      <RowList>
        {rows.map((row, index) => (
          <EntryRow
            key={row.entryId}
            ref={rowRef?.(index)}
            row={row}
            timezone={timezone}
            needsYou={needsYou}
          />
        ))}
      </RowList>
      {children}
    </RowSection>
  );
}

// How many of an open Entry's roster have confirmed; nothing once it is Done.
function confirmedOf(row: Row) {
  if (isDone(row)) return undefined;
  return m["entry.confirmedCount"]({
    fulfilled: row.roster.filter((member) => member.fulfilled).length,
    total: row.roster.length,
  });
}

// What an Entry row says: its subject ("{Tier}, {when}") and the summary the screen reader reads.
function entryText(row: Row, timezone: string) {
  const when = formatInstant(row.occurredAt, timezone);
  const status = isDone(row) ? ENTRY_STATUS_LABEL[row.status]() : undefined;
  const confirmed = confirmedOf(row);
  const reason =
    row.rejectionReason === undefined
      ? undefined
      : m["entry.rejectionReason"]({ reason: row.rejectionReason });
  const subject = `${row.tierLabel}, ${when}`;
  const label = [subject, status, confirmed, reason].filter(Boolean).join(", ");
  return { when, status, confirmed, reason, subject, label };
}

// One Entry: its Tier and when, how many of its roster have confirmed while it is
// open, and its status Badge and any rejection reason once Done.
function EntryRow({
  row,
  timezone,
  needsYou,
  ref,
}: {
  row: Row;
  timezone: string;
  needsYou: boolean;
  ref?: Ref<View | null>;
}) {
  const text = entryText(row, timezone);
  return (
    <ListRow
      ref={ref}
      href={{ pathname: "/entries/[entryId]", params: { entryId: row.entryId } }}
      label={text.label}
      title={row.tierLabel}
      meta={
        <>
          <RowMeta>{[text.when, text.confirmed].filter(Boolean).join(" · ")}</RowMeta>
          {text.status !== undefined && (
            <Badge tone={ENTRY_STATUS_TONE[row.status]} label={text.status} />
          )}
          {text.reason !== undefined && <RowMeta>{text.reason}</RowMeta>}
        </>
      }
      actions={needsYou ? <ConfirmMyPart row={row} subject={text.subject} /> : undefined}
    />
  );
}

// A Needs your part row's inline action: a short label, named by the Entry.
function ConfirmMyPart({ row, subject }: { row: Row; subject: string }) {
  return (
    <ButtonLink
      href={{ pathname: "/entries/[entryId]/fulfil", params: { entryId: row.entryId } }}
      label={m["entry.confirmMyPart"]()}
      accessibleName={m["entry.confirmMyPartIn"]({ entry: subject })}
      variant="outline"
    />
  );
}
