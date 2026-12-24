import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type Configuration, configurationIssues } from "@urban-legends/domain";
import { getLocale, m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { ConfigurationForm } from "~/components/configuration/ConfigurationForm";
import { FormActions } from "~/components/FormSection";
import { ListRow, RowList } from "~/components/ListRow";
import { PageHeader } from "~/components/PageHeader";
import { LoadingView } from "~/components/states";
import { Button } from "~/components/ui/button";
import { UserIdentity } from "~/components/UserIdentity";
import { useMutation } from "~/lib/calls";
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

  if (base === null || draft === null || versions === undefined) {
    return (
      <Page>
        <LoadingView />
      </Page>
    );
  }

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
    <Page>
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
      <Versions versions={versions} timezone={competition.timezone} onView={setViewing} />
    </Page>
  );
}

// The PageHeader renders before the data loads (docs/design/screens.md#every-family).
function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6">
      <PageHeader title={m["section.configuration"]()} />
      {children}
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

  // Seeded while rendering, as soon as the snapshot arrives (no effect, no extra frame).
  if (base === null && current !== undefined) {
    setBase({ version: current.version, config: current.config });
    setDraft(current.config);
  }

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
  const [formRef, focusFirstInvalid] = useInvalidFocus();
  // Save stays enabled with issues: it focuses the first (docs/design/accessibility-web.md#forms).
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (issues.length > 0) focusFirstInvalid();
    else onSave();
  };
  return (
    <form ref={formRef} noValidate onSubmit={save} className="flex flex-col gap-6">
      {ended && <p className="text-body text-muted-foreground">{m["configuration.ended"]()}</p>}
      <InlineAlert focus={conflict}>
        {conflict && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>{m["configuration.conflict"]()}</p>
            <Button variant="secondary" onClick={onReload}>
              {m["configuration.reload"]()}
            </Button>
          </div>
        )}
      </InlineAlert>
      <ConfigurationForm
        value={draft}
        onChange={onChange}
        issues={issues}
        timezoneLocked={timezoneLocked}
        readOnly={ended}
      />
      {!ended && (
        <FormActions
          submit={m["configuration.save"]()}
          pending={pending}
          alert={<InlineAlert focus={refused}>{refused?.text}</InlineAlert>}
        />
      )}
    </form>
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
    <section aria-labelledby="configuration-snapshot" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="configuration-snapshot" className="text-title font-semibold">
          {m["configuration.version"]({ version })}
        </h2>
        <p className="text-body text-muted-foreground">{m["configuration.snapshot"]()}</p>
      </div>
      <ConfigurationForm
        value={snapshot.config}
        issues={[]}
        timezoneLocked={timezoneLocked}
        readOnly
      />
      <div className="flex flex-wrap gap-3">
        {onRestore !== undefined && (
          <Button onClick={() => onRestore(snapshot.config)}>{m["configuration.restore"]()}</Button>
        )}
        <Button variant="secondary" onClick={onBack}>
          {m["configuration.back"]()}
        </Button>
      </div>
    </section>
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
  return (
    <section aria-labelledby="configuration-versions" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 id="configuration-versions" className="text-title font-semibold">
          {m["configuration.versions"]()}
        </h2>
        <p className="text-body text-muted-foreground">{m["competition.timesIn"]({ timezone })}</p>
      </div>
      <RowList>
        {versions.map(({ version, author, createdAt }) => (
          <ListRow
            key={version}
            title={<span className="font-semibold">{m["configuration.version"]({ version })}</span>}
            meta={
              <>
                <UserIdentity user={author} />
                <span>{formatInstant(createdAt, timezone)}</span>
              </>
            }
            actions={
              <Button
                variant="outline"
                size="sm"
                aria-label={m["configuration.viewVersion"]({ version })}
                onClick={() => onView(version)}
              >
                {m["configuration.view"]()}
              </Button>
            }
          />
        ))}
      </RowList>
    </section>
  );
}
