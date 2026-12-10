import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type Configuration, configurationIssues } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { ConfigurationForm } from "~/components/configuration/ConfigurationForm";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useCompetitionScope } from "~/lib/competitionScope";
import { restoreRemovedTiers } from "~/lib/configurationDraft";
import { formatInstant } from "~/lib/datetime";
import { useInvalidFocus } from "~/lib/invalidFocus";
import { refusalCode, refusalMessage, type Refused, useRefusal } from "~/lib/refusal";
import { InlineAlert } from "~/components/ui/inline-alert";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/configuration")({
  component: ConfigurationPage,
});

type Base = { version: number; config: Configuration };

const heading = "text-heading font-semibold tracking-tight";

// The draft is seeded once from the latest snapshot, which always equals the
// stored Configuration, and no live query touches it after: another client's
// save re-runs every query, and would otherwise wipe the edits. Only the first
// load, Reload and a successful save replace `base`, the version Save sends as
// `expectedVersion`.
function ConfigurationPage() {
  const { competition } = useCompetitionScope();
  const competitionId = competition._id;
  const ended = competition.status === "ended";
  const update = useMutation(api.competitions.updateConfiguration);
  const versions = useQuery(api.configVersions.list, { competitionId });
  const { base, setBase, draft, setDraft } = useDraft(competitionId, versions?.[0]?.version);
  const [conflict, setConflict] = useState(false);
  const [pending, setPending] = useState(false);
  const [viewing, setViewing] = useState<number | null>(null);
  const { refused, say, clear } = useRefusal();

  if (base === null || draft === null || versions === undefined) return <LoadingView />;

  const save = () => {
    const sent = draft;
    setPending(true);
    clear();
    update({ competitionId, expectedVersion: base.version, config: sent })
      .then((version) => {
        setBase({ version, config: sent });
        toast.success(m["configuration.saved"]({ version }));
      })
      .catch((error: unknown) => {
        const text = saveRefused(error, {
          sent,
          stored: base.config,
          onConflict: () => setConflict(true),
          onRestore: setDraft,
        });
        if (text !== null) say(text);
      })
      .finally(() => setPending(false));
  };

  const reload = () => {
    setConflict(false);
    setBase(null);
  };

  const restore = (config: Configuration) => {
    setDraft(config);
    setViewing(null);
  };

  const timezoneLocked = competition.status !== "draft";
  return (
    <div className="flex flex-col gap-6 p-6">
      <h1 className={heading}>{m["section.configuration"]()}</h1>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {viewing === null ? (
            <Editor
              draft={draft}
              onChange={setDraft}
              ended={ended}
              conflict={conflict}
              pending={pending}
              refused={refused}
              timezoneLocked={timezoneLocked}
              onSave={save}
              onReload={reload}
            />
          ) : (
            <Snapshot
              competitionId={competitionId}
              version={viewing}
              timezoneLocked={timezoneLocked}
              onBack={() => setViewing(null)}
              onRestore={ended ? undefined : restore}
            />
          )}
        </div>
        <Versions versions={versions} timezone={competition.timezone} onView={setViewing} />
      </div>
    </div>
  );
}

// `base` and the draft, both seeded once from the `latest` snapshot and again
// whenever `base` is cleared (Reload).
function useDraft(competitionId: Id<"competitions">, latest: number | undefined) {
  const [base, setBase] = useState<Base | null>(null);
  const [draft, setDraft] = useState<Configuration | null>(null);
  const current = useQuery(
    api.configVersions.get,
    base === null && latest !== undefined ? { competitionId, version: latest } : "skip",
  );

  useEffect(() => {
    if (base !== null || current === undefined) return;
    setBase({ version: current.version, config: current.config });
    setDraft(current.config);
  }, [base, current]);

  return { base, setBase, draft, setDraft };
}

// A refused Save: a newer version stored meanwhile is a conflict to reload, and
// a Tier still in use puts back every Tier the draft dropped, since the refusal
// is bare. Both of those and anything else come back as the words for the
// alert above Save; a conflict has its own banner instead.
function saveRefused(
  error: unknown,
  {
    sent,
    stored,
    onConflict,
    onRestore,
  }: {
    sent: Configuration;
    stored: Configuration;
    onConflict: () => void;
    onRestore: (config: Configuration) => void;
  },
): string | null {
  const code = refusalCode(error);
  if (code === "configurationConflict") {
    onConflict();
    return null;
  }
  if (code === "tierInUse") {
    const { config, restored } = restoreRemovedTiers(sent, stored);
    onRestore(config);
    const tiers = new Intl.ListFormat(getLocale(), { type: "conjunction" }).format(
      restored.map((tier) => tier.label),
    );
    return m["configuration.tierInUse"]({ tiers });
  }
  return refusalMessage(error);
}

// The draft's form, with the ended notice, the conflict banner and Save.
function Editor({
  draft,
  onChange,
  ended,
  conflict,
  pending,
  refused,
  timezoneLocked,
  onSave,
  onReload,
}: {
  draft: Configuration;
  onChange: (config: Configuration) => void;
  ended: boolean;
  conflict: boolean;
  pending: boolean;
  refused: Refused;
  timezoneLocked: boolean;
  onSave: () => void;
  onReload: () => void;
}) {
  const issues = configurationIssues(draft);
  const [formRef, focusFirstInvalid] = useInvalidFocus<HTMLDivElement>();
  // Save stays enabled with issues: it focuses the first (docs/design/accessibility-web.md#forms).
  const save = () => (issues.length > 0 ? focusFirstInvalid() : onSave());
  return (
    <div ref={formRef} className="contents">
      {ended && <p className="text-body text-muted-foreground">{m["configuration.ended"]()}</p>}
      {conflict && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-destructive/10 p-4 text-body text-destructive"
        >
          <p>{m["configuration.conflict"]()}</p>
          <Button variant="outline" onClick={onReload}>
            {m["configuration.reload"]()}
          </Button>
        </div>
      )}
      <ConfigurationForm
        value={draft}
        onChange={onChange}
        issues={issues}
        timezoneLocked={timezoneLocked}
        readOnly={ended}
      />
      <InlineAlert focus={refused}>{refused?.text}</InlineAlert>
      {!ended && (
        <div>
          <Button size="lg" disabled={pending || conflict} onClick={save}>
            {m["configuration.save"]()}
          </Button>
        </div>
      )}
    </div>
  );
}

// Shown in place of the editor, never beside it, so no label appears twice.
// Restore copies the snapshot into the draft and leaves `base` alone, so the
// next Save writes it as a new version.
function Snapshot({
  competitionId,
  version,
  timezoneLocked,
  onBack,
  onRestore,
}: {
  competitionId: Id<"competitions">;
  version: number;
  timezoneLocked: boolean;
  onBack: () => void;
  onRestore: ((config: Configuration) => void) | undefined;
}) {
  const snapshot = useQuery(api.configVersions.get, { competitionId, version });
  if (snapshot === undefined) return <LoadingView />;

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-title font-semibold">{m["configuration.version"]({ version })}</h2>
        <p className="text-body text-muted-foreground">{m["configuration.snapshot"]()}</p>
      </div>
      <ConfigurationForm
        value={snapshot.config}
        issues={[]}
        timezoneLocked={timezoneLocked}
        readOnly
      />
      <div className="flex gap-2">
        <Button variant="outline" size="lg" onClick={onBack}>
          {m["configuration.back"]()}
        </Button>
        {onRestore !== undefined && (
          <Button size="lg" onClick={() => onRestore(snapshot.config)}>
            {m["configuration.restore"]()}
          </Button>
        )}
      </div>
    </>
  );
}

type VersionSummary = FunctionReturnType<typeof api.configVersions.list>[number];

function Versions({
  versions,
  timezone,
  onView,
}: {
  versions: VersionSummary[];
  timezone: string;
  onView: (version: number) => void;
}) {
  const headingId = useId();
  return (
    <aside aria-labelledby={headingId} className="flex flex-col gap-3 lg:w-80">
      <h2 id={headingId} className="text-title font-semibold">
        {m["configuration.versions"]()}
      </h2>
      <p className="text-body text-muted-foreground">{m["competition.timesIn"]({ timezone })}</p>
      <ul className="flex flex-col gap-2">
        {versions.map(({ version, author, createdAt }) => (
          <li
            key={version}
            className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 ring-1 ring-foreground/10"
          >
            <div className="flex min-w-0 flex-col gap-1 text-body">
              <span className="font-semibold">{m["configuration.version"]({ version })}</span>
              <UserIdentity user={author} />
              <span className="text-muted-foreground">{formatInstant(createdAt, timezone)}</span>
            </div>
            <Button
              variant="outline"
              aria-label={m["configuration.viewVersion"]({ version })}
              onClick={() => onView(version)}
            >
              {m["configuration.view"]()}
            </Button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
