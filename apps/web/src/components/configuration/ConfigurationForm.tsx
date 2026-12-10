import { type Configuration, type ConfigurationIssue, TIMEZONES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Combobox } from "~/components/ui/combobox";
import { Field } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { Select } from "~/components/ui/select";
import {
  addCap,
  addTier,
  issueAt,
  moveTier,
  removeCap,
  removeTier,
} from "~/lib/configurationDraft";

type Props = {
  value: Configuration;
  /** Absent for a snapshot, which renders read-only. */
  onChange?: (next: Configuration) => void;
  issues: readonly ConfigurationIssue[];
  timezoneLocked: boolean;
  readOnly: boolean;
};

type Cap = Configuration["caps"][number];

// Each Select's choices; the labels are read at render, so they follow the locale.
const option = <Value extends string>(value: Value, label: () => string) => ({
  value,
  get label() {
    return label();
  },
});
const GROUP_RULE_KINDS = [
  option("ratio", m["configuration.groupRule.ratio"]),
  option("count", m["configuration.groupRule.count"]),
];
const REVIEW_MODES = [
  option("manual", m["configuration.review.manual"]),
  option("auto", m["configuration.review.auto"]),
];
const CAP_SCOPES = [
  option("team", m["configuration.capScope.team"]),
  option("user", m["configuration.capScope.user"]),
];
const CAP_WINDOWS = [
  option("day", m["configuration.capWindow.day"]),
  option("week", m["configuration.capWindow.week"]),
];
const CAP_COUNTS = [
  option("all", m["configuration.capCounts.all"]),
  option("group", m["configuration.capCounts.group"]),
];

const section = "flex flex-col gap-4 rounded-lg p-4 ring-1 ring-foreground/10";
const legend = "px-1 text-body font-semibold";
const row = "flex flex-col gap-3 rounded-sm p-3 ring-1 ring-foreground/10";
const grid = "grid gap-4 sm:grid-cols-2";

// A number input holds NaN while empty: it renders as '' and an empty field
// parses back to NaN, never to the 0 `Number('')` gives, so configurationIssues
// reports it.
const shown = (value: number) => (Number.isNaN(value) ? "" : value);
const parsed = (raw: string) => (raw === "" ? Number.NaN : Number(raw));

/**
 * A Configuration as seven named sections, each field showing its
 * configurationIssues entry inline. Presentational: the caller owns the value.
 * Read-only for a snapshot or an ended Competition, which also drops the
 * add, move and remove controls.
 */
export function ConfigurationForm({ value, onChange, issues, timezoneLocked, readOnly }: Props) {
  const locked = readOnly || onChange === undefined;
  const change = (next: Configuration) => onChange?.(next);
  const { tiers, groupRule } = value.scoring;
  const evidence = value.entry.evidencePerParticipation;

  const issueOf = (path: string) => issueMessage(issueAt(issues, path));
  const issueText = (path: string) => <IssueText issue={issueAt(issues, path)} />;

  const numberField = (
    path: string,
    label: string,
    current: number,
    set: (n: number) => void,
    step = "1",
  ) => (
    <Field label={label} error={issueOf(path)}>
      <Input
        type="number"
        step={step}
        value={shown(current)}
        onChange={(e) => set(parsed(e.target.value))}
        className="max-w-sm"
      />
    </Field>
  );

  const setTier = (index: number, tier: (typeof tiers)[number]) =>
    change({
      ...value,
      scoring: { ...value.scoring, tiers: tiers.map((t, i) => (i === index ? tier : t)) },
    });
  const setCap = (index: number, cap: Cap) =>
    change({ ...value, caps: value.caps.map((c, i) => (i === index ? cap : c)) });

  // A stored zone missing from the list stays selectable, so the picker never
  // shows a zone the Configuration does not hold.
  const zones = TIMEZONES.includes(value.timezone) ? TIMEZONES : [value.timezone, ...TIMEZONES];

  return (
    <fieldset disabled={locked} className="flex min-w-0 flex-col gap-6">
      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.timezone"]()}</legend>
        <Field
          label={m["configuration.timezone"]()}
          hint={timezoneLocked ? m["configuration.timezoneLocked"]() : undefined}
          error={issueOf("timezone")}
        >
          <Combobox
            items={zones}
            value={value.timezone}
            onValueChange={(timezone) => change({ ...value, timezone })}
            itemToStringLabel={(zone) => zone}
            isItemEqualToValue={(zone, selected) => zone === selected}
            itemKey={(zone) => zone}
            empty={m["profile.timezoneEmpty"]()}
            disabled={locked || timezoneLocked}
          />
        </Field>
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.tiers"]()}</legend>
        {issueText("scoring.tiers")}
        {tiers.map((tier, index) => {
          const path = `scoring.tiers.${index}`;
          return (
            // Tier labels are authored data, never translated.
            <div
              key={tier.key}
              role="group"
              aria-label={m["configuration.tier"]({ n: index + 1 })}
              className={row}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-body font-semibold">
                  {m["configuration.tier"]({ n: index + 1 })}
                </p>
                {!locked && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={m["configuration.moveTierUp"]({ tier: tier.label })}
                      disabled={index === 0}
                      onClick={() => change(moveTier(value, index, -1))}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={m["configuration.moveTierDown"]({ tier: tier.label })}
                      disabled={index === tiers.length - 1}
                      onClick={() => change(moveTier(value, index, 1))}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={m["configuration.removeTier"]({ tier: tier.label })}
                      onClick={() => change(removeTier(value, index))}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-body text-muted-foreground">
                {m["configuration.tierKey"]({ key: tier.key })}
              </p>
              {issueText(`${path}.key`)}
              <Field label={m["configuration.tierLabel"]()} error={issueOf(`${path}.label`)}>
                <Input
                  value={tier.label}
                  onChange={(e) => setTier(index, { ...tier, label: e.target.value })}
                  className="max-w-sm"
                />
              </Field>
              <div className={grid}>
                {numberField(
                  `${path}.points.individual`,
                  m["configuration.individualPoints"](),
                  tier.points.individual,
                  (n) => setTier(index, { ...tier, points: { ...tier.points, individual: n } }),
                )}
                {numberField(
                  `${path}.points.group`,
                  m["configuration.groupPoints"](),
                  tier.points.group,
                  (n) => setTier(index, { ...tier, points: { ...tier.points, group: n } }),
                )}
              </div>
            </div>
          );
        })}
        {!locked && <NewTier onAdd={(label) => change(addTier(value, label))} />}
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.groupRule"]()}</legend>
        <div className={grid}>
          <Field label={m["configuration.groupRuleKind"]()}>
            <Select
              value={groupRule.kind}
              onValueChange={(kind) => {
                if (kind === groupRule.kind) return;
                change({
                  ...value,
                  scoring: {
                    ...value.scoring,
                    groupRule: kind === "ratio" ? { kind, min: 0.5 } : { kind, min: 2 },
                  },
                });
              }}
              options={GROUP_RULE_KINDS}
              disabled={locked}
            />
          </Field>
          {numberField(
            "scoring.groupRule.min",
            m["configuration.minimum"](),
            groupRule.min,
            (min) =>
              change({ ...value, scoring: { ...value.scoring, groupRule: { ...groupRule, min } } }),
            groupRule.kind === "ratio" ? "any" : "1",
          )}
        </div>
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.evidence"]()}</legend>
        <div className={grid}>
          {numberField(
            "entry.evidencePerParticipation.min",
            m["configuration.minimum"](),
            evidence.min,
            (min) =>
              change({
                ...value,
                entry: { ...value.entry, evidencePerParticipation: { ...evidence, min } },
              }),
          )}
          {numberField(
            "entry.evidencePerParticipation.max",
            m["configuration.maximum"](),
            evidence.max,
            (max) =>
              change({
                ...value,
                entry: { ...value.entry, evidencePerParticipation: { ...evidence, max } },
              }),
          )}
        </div>
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.review"]()}</legend>
        <div className={grid}>
          {(
            [
              ["entries", m["configuration.reviewEntries"]()],
              ["missionClaims", m["configuration.reviewMissionClaims"]()],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              <Select
                value={value.review[key]}
                onValueChange={(mode) =>
                  change({ ...value, review: { ...value.review, [key]: mode } })
                }
                options={REVIEW_MODES}
                disabled={locked}
              />
            </Field>
          ))}
        </div>
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.caps"]()}</legend>
        {value.caps.map((cap, index) => {
          const n = index + 1;
          const path = `caps.${index}`;
          return (
            // Caps have no key of their own, so a row is its position.
            <div
              key={index}
              role="group"
              aria-label={m["configuration.cap"]({ n })}
              className={row}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-body font-semibold">{m["configuration.cap"]({ n })}</p>
                {!locked && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={m["configuration.removeCap"]({ n })}
                    onClick={() => change(removeCap(value, index))}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
              <div className={grid}>
                <Field label={m["configuration.capScope"]()}>
                  <Select
                    value={cap.scope}
                    onValueChange={(scope) => setCap(index, { ...cap, scope })}
                    options={CAP_SCOPES}
                    disabled={locked}
                  />
                </Field>
                <Field label={m["configuration.capWindow"]()}>
                  <Select
                    value={cap.window}
                    onValueChange={(window) => setCap(index, { ...cap, window })}
                    options={CAP_WINDOWS}
                    disabled={locked}
                  />
                </Field>
                {numberField(`${path}.max`, m["configuration.maximum"](), cap.max, (max) =>
                  setCap(index, { ...cap, max }),
                )}
                <Field label={m["configuration.capCounts"]()}>
                  <Select
                    value={cap.counts}
                    onValueChange={(counts) => setCap(index, { ...cap, counts })}
                    options={CAP_COUNTS}
                    disabled={locked}
                  />
                </Field>
              </div>
            </div>
          );
        })}
        {!locked && (
          <div>
            <Button variant="outline" onClick={() => change(addCap(value))}>
              {m["configuration.addCap"]()}
            </Button>
          </div>
        )}
      </fieldset>

      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.teamSize"]()}</legend>
        <div className={grid}>
          {numberField("teamSize.min", m["configuration.minimum"](), value.teamSize.min, (min) =>
            change({ ...value, teamSize: { ...value.teamSize, min } }),
          )}
          {numberField("teamSize.max", m["configuration.maximum"](), value.teamSize.max, (max) =>
            change({ ...value, teamSize: { ...value.teamSize, max } }),
          )}
        </div>
      </fieldset>
    </fieldset>
  );
}

// The label is typed first, since a Tier's key comes from it once and never changes.
function NewTier({ onAdd }: { onAdd: (label: string) => void }) {
  const [label, setLabel] = useState("");
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Field label={m["configuration.newTierLabel"]()}>
        <Input value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <Button
        variant="outline"
        disabled={label.trim() === ""}
        onClick={() => {
          onAdd(label.trim());
          setLabel("");
        }}
      >
        {m["configuration.addTier"]()}
      </Button>
    </div>
  );
}

const issueMessage = (issue: ConfigurationIssue | undefined) =>
  issue === undefined ? null : m[`configuration.issue.${issue.code}`]();

/** An issue of a whole section or row, which no one field holds. */
function IssueText({ issue }: { issue: ConfigurationIssue | undefined }) {
  if (issue === undefined) return null;
  return <p className="text-body text-destructive">{issueMessage(issue)}</p>;
}
