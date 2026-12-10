import { type Configuration, type ConfigurationIssue, TIMEZONES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Field } from "~/components/CompetitionDetailsFields";
import { Button } from "~/components/ui/button";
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

const input =
  "w-full max-w-sm rounded-sm border border-input bg-transparent px-3 text-body outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive disabled:opacity-60";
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
  const id = useId();
  const locked = readOnly || onChange === undefined;
  const change = (next: Configuration) => onChange?.(next);
  const { tiers, groupRule } = value.scoring;
  const evidence = value.entry.evidencePerParticipation;

  const fieldProps = (path: string) => {
    const issue = issueAt(issues, path);
    return {
      id: `${id}-${path}`,
      "aria-invalid": issue === undefined ? undefined : true,
      "aria-describedby": issue === undefined ? undefined : `${id}-${path}-issue`,
    };
  };
  const issueText = (path: string) => (
    <IssueText id={`${id}-${path}-issue`} issue={issueAt(issues, path)} />
  );

  const numberField = (
    path: string,
    label: string,
    current: number,
    set: (n: number) => void,
    step = "1",
  ) => (
    <Field id={`${id}-${path}`} label={label}>
      <input
        {...fieldProps(path)}
        type="number"
        step={step}
        value={shown(current)}
        onChange={(e) => set(parsed(e.target.value))}
        className={`${input} h-9`}
      />
      {issueText(path)}
    </Field>
  );

  const setTier = (index: number, tier: (typeof tiers)[number]) =>
    change({
      ...value,
      scoring: { ...value.scoring, tiers: tiers.map((t, i) => (i === index ? tier : t)) },
    });
  const setCap = (index: number, cap: Cap) =>
    change({ ...value, caps: value.caps.map((c, i) => (i === index ? cap : c)) });

  // A stored zone missing from the list stays selectable, so the select never
  // shows a zone the Configuration does not hold.
  const zones = TIMEZONES.includes(value.timezone) ? TIMEZONES : [value.timezone, ...TIMEZONES];
  const timezoneIssue = issueAt(issues, "timezone");
  const timezoneDescribedBy = [
    timezoneLocked ? `${id}-timezone-locked` : undefined,
    timezoneIssue === undefined ? undefined : `${id}-timezone-issue`,
  ].filter((part) => part !== undefined);

  return (
    <fieldset disabled={locked} className="flex min-w-0 flex-col gap-6">
      <fieldset className={section}>
        <legend className={legend}>{m["configuration.section.timezone"]()}</legend>
        <Field id={`${id}-timezone`} label={m["configuration.timezone"]()}>
          <select
            id={`${id}-timezone`}
            value={value.timezone}
            disabled={timezoneLocked}
            aria-invalid={timezoneIssue === undefined ? undefined : true}
            aria-describedby={
              timezoneDescribedBy.length > 0 ? timezoneDescribedBy.join(" ") : undefined
            }
            onChange={(e) => change({ ...value, timezone: e.target.value })}
            className={`${input} h-9`}
          >
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
          {timezoneLocked && (
            <p id={`${id}-timezone-locked`} className="text-body text-muted-foreground">
              {m["configuration.timezoneLocked"]()}
            </p>
          )}
          {issueText("timezone")}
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
              <Field id={`${id}-${path}.label`} label={m["configuration.tierLabel"]()}>
                <input
                  {...fieldProps(`${path}.label`)}
                  value={tier.label}
                  onChange={(e) => setTier(index, { ...tier, label: e.target.value })}
                  className={`${input} h-9`}
                />
                {issueText(`${path}.label`)}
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
          <Field id={`${id}-groupRule-kind`} label={m["configuration.groupRuleKind"]()}>
            <select
              id={`${id}-groupRule-kind`}
              value={groupRule.kind}
              onChange={(e) => {
                const kind = e.target.value === "ratio" ? "ratio" : "count";
                if (kind === groupRule.kind) return;
                change({
                  ...value,
                  scoring: {
                    ...value.scoring,
                    groupRule: kind === "ratio" ? { kind, min: 0.5 } : { kind, min: 2 },
                  },
                });
              }}
              className={`${input} h-9`}
            >
              <option value="ratio">{m["configuration.groupRule.ratio"]()}</option>
              <option value="count">{m["configuration.groupRule.count"]()}</option>
            </select>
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
            <Field key={key} id={`${id}-review-${key}`} label={label}>
              <select
                id={`${id}-review-${key}`}
                value={value.review[key]}
                onChange={(e) =>
                  change({
                    ...value,
                    review: {
                      ...value.review,
                      [key]: e.target.value === "auto" ? "auto" : "manual",
                    },
                  })
                }
                className={`${input} h-9`}
              >
                <option value="manual">{m["configuration.review.manual"]()}</option>
                <option value="auto">{m["configuration.review.auto"]()}</option>
              </select>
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
                <Field id={`${id}-${path}.scope`} label={m["configuration.capScope"]()}>
                  <select
                    id={`${id}-${path}.scope`}
                    value={cap.scope}
                    onChange={(e) =>
                      setCap(index, { ...cap, scope: e.target.value === "user" ? "user" : "team" })
                    }
                    className={`${input} h-9`}
                  >
                    <option value="team">{m["configuration.capScope.team"]()}</option>
                    <option value="user">{m["configuration.capScope.user"]()}</option>
                  </select>
                </Field>
                <Field id={`${id}-${path}.window`} label={m["configuration.capWindow"]()}>
                  <select
                    id={`${id}-${path}.window`}
                    value={cap.window}
                    onChange={(e) =>
                      setCap(index, { ...cap, window: e.target.value === "week" ? "week" : "day" })
                    }
                    className={`${input} h-9`}
                  >
                    <option value="day">{m["configuration.capWindow.day"]()}</option>
                    <option value="week">{m["configuration.capWindow.week"]()}</option>
                  </select>
                </Field>
                {numberField(`${path}.max`, m["configuration.maximum"](), cap.max, (max) =>
                  setCap(index, { ...cap, max }),
                )}
                <Field id={`${id}-${path}.counts`} label={m["configuration.capCounts"]()}>
                  <select
                    id={`${id}-${path}.counts`}
                    value={cap.counts}
                    onChange={(e) =>
                      setCap(index, {
                        ...cap,
                        counts: e.target.value === "group" ? "group" : "all",
                      })
                    }
                    className={`${input} h-9`}
                  >
                    <option value="all">{m["configuration.capCounts.all"]()}</option>
                    <option value="group">{m["configuration.capCounts.group"]()}</option>
                  </select>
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
  const id = useId();
  const [label, setLabel] = useState("");
  return (
    <div className="flex flex-wrap items-end gap-2">
      <Field id={id} label={m["configuration.newTierLabel"]()}>
        <input
          id={id}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className={`${input} h-9`}
        />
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

function IssueText({ id, issue }: { id: string; issue: ConfigurationIssue | undefined }) {
  if (issue === undefined) return null;
  return (
    <p id={id} className="text-body text-destructive">
      {m[`configuration.issue.${issue.code}`]()}
    </p>
  );
}
