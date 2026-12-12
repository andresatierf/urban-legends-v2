import { Menu } from "@base-ui/react/menu";
import { type Configuration, type ConfigurationIssue, TIMEZONES } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Ellipsis } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { FormSection } from "~/components/FormSection";
import { Button, buttonVariants } from "~/components/ui/button";
import { Combobox } from "~/components/ui/combobox";
import { Field } from "~/components/ui/field";
import { InlineAlert } from "~/components/ui/inline-alert";
import { Input } from "~/components/ui/input";
import { MenuItem, MenuPopup } from "~/components/ui/menu";
import { Select } from "~/components/ui/select";
import {
  addCap,
  addTier,
  issueAt,
  moveTier,
  removeCap,
  removeTier,
} from "~/lib/configurationDraft";
import { useFieldRefusal } from "~/lib/invalidFocus";

type Props = {
  value: Configuration;
  /** Absent for a snapshot, which renders read-only. */
  onChange?: (next: Configuration) => void;
  issues: readonly ConfigurationIssue[];
  timezoneLocked: boolean;
  readOnly: boolean;
};

type Tier = Configuration["scoring"]["tiers"][number];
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

const grid = "grid gap-4 sm:grid-cols-2";

// A number input holds NaN while empty: it renders as '' and an empty field
// parses back to NaN, never to the 0 `Number('')` gives, so configurationIssues
// reports it.
const shown = (value: number) => (Number.isNaN(value) ? "" : value);
const parsed = (raw: string) => (raw === "" ? Number.NaN : Number(raw));

const issueMessage = (issue: ConfigurationIssue | undefined) =>
  issue === undefined ? null : m[`configuration.issue.${issue.code}`]();

/** A labelled number input showing the issue at `path`. */
function NumberField({
  issues,
  path,
  label,
  value,
  onChange,
  step = "1",
}: {
  issues: readonly ConfigurationIssue[];
  path: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: string;
}) {
  return (
    <Field label={label} error={issueMessage(issueAt(issues, path))}>
      <Input
        type="number"
        step={step}
        value={shown(value)}
        onChange={(e) => onChange(parsed(e.target.value))}
        className="max-w-sm"
      />
    </Field>
  );
}

/** An issue of a whole section or row, which no one field holds: an InlineAlert, or nothing. */
function IssueAlert({ issue }: { issue: ConfigurationIssue | undefined }) {
  return <InlineAlert>{issue === undefined ? null : issueMessage(issue)}</InlineAlert>;
}

/**
 * Where focus goes after a row control removed or moved a row
 * (docs/design/accessibility-web.md#controls-that-remove-themselves): a row's
 * "Actions for …" trigger by its key, else the section's Add button.
 */
function useHandOff() {
  const targets = useRef(new Map<string, HTMLElement>());
  const [next, setNext] = useState<{ key: string } | null>(null);
  useEffect(() => {
    if (next === null) return;
    // After the menu has closed and handed focus back to its (possibly gone) trigger.
    const frame = requestAnimationFrame(() => targets.current.get(next.key)?.focus());
    return () => cancelAnimationFrame(frame);
  }, [next]);
  return {
    ref: (key: string) => (element: HTMLElement | null) => {
      if (element === null) targets.current.delete(key);
      else targets.current.set(key, element);
    },
    focus: (key: string) => setNext({ key }),
  };
}

/** A Tier or Cap row's "Actions for {name}" menu: Move up and down (Tiers only), then Remove. */
function RowActions({
  name,
  triggerRef,
  onMove,
  onRemove,
}: {
  name: string;
  triggerRef: (element: HTMLElement | null) => void;
  onMove?: (delta: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        ref={triggerRef}
        aria-label={m["configuration.rowActions"]({ name })}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
      >
        <Ellipsis aria-hidden="true" />
      </Menu.Trigger>
      <MenuPopup align="end">
        {onMove !== undefined && (
          <>
            <MenuItem onClick={() => onMove(-1)}>{m["configuration.moveUp"]()}</MenuItem>
            <MenuItem onClick={() => onMove(1)}>{m["configuration.moveDown"]()}</MenuItem>
          </>
        )}
        <MenuItem destructive onClick={onRemove}>
          {m["configuration.remove"]()}
        </MenuItem>
      </MenuPopup>
    </Menu.Root>
  );
}

/** One Tier or Cap: a named group with its heading and, when editable, its Actions menu. */
function Row({
  title,
  actions,
  children,
}: {
  title: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <fieldset
      aria-labelledby={id}
      className="flex min-w-0 flex-col gap-4 border-b border-border pb-6 last-of-type:border-b-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p id={id} className="text-body font-semibold">
          {title}
        </p>
        {actions}
      </div>
      {children}
    </fieldset>
  );
}

type Editing = {
  value: Configuration;
  change: (next: Configuration) => void;
  issues: readonly ConfigurationIssue[];
  locked: boolean;
};

const ADD_TIER = "add-tier";
const ADD_CAP = "add-cap";

function TierRows({ value, change, issues, locked }: Editing) {
  const { tiers } = value.scoring;
  const handOff = useHandOff();
  const setTier = (index: number, tier: Tier) =>
    change({
      ...value,
      scoring: { ...value.scoring, tiers: tiers.map((t, i) => (i === index ? tier : t)) },
    });
  const remove = (index: number) => {
    change(removeTier(value, index));
    handOff.focus(tiers[index + 1]?.key ?? ADD_TIER);
  };
  const move = (index: number, delta: -1 | 1) => {
    change(moveTier(value, index, delta));
    handOff.focus(tiers[index]!.key);
  };

  return (
    <>
      <IssueAlert issue={issueAt(issues, "scoring.tiers")} />
      {tiers.map((tier, index) => {
        const path = `scoring.tiers.${index}`;
        const points = (key: "individual" | "group") => (n: number) =>
          setTier(index, { ...tier, points: { ...tier.points, [key]: n } });
        return (
          // Tier labels are authored data, never translated.
          <Row
            key={tier.key}
            title={m["configuration.tier"]({ n: index + 1 })}
            actions={
              !locked && (
                <RowActions
                  name={tier.label}
                  triggerRef={handOff.ref(tier.key)}
                  onMove={(delta) => move(index, delta)}
                  onRemove={() => remove(index)}
                />
              )
            }
          >
            <p className="text-body text-muted-foreground">
              {m["configuration.tierKey"]({ key: tier.key })}
            </p>
            <IssueAlert issue={issueAt(issues, `${path}.key`)} />
            <Field
              label={m["configuration.tierLabel"]()}
              error={issueMessage(issueAt(issues, `${path}.label`))}
            >
              <Input
                value={tier.label}
                onChange={(e) => setTier(index, { ...tier, label: e.target.value })}
                className="max-w-sm"
              />
            </Field>
            <div className={grid}>
              <NumberField
                issues={issues}
                path={`${path}.points.individual`}
                label={m["configuration.individualPoints"]()}
                value={tier.points.individual}
                onChange={points("individual")}
              />
              <NumberField
                issues={issues}
                path={`${path}.points.group`}
                label={m["configuration.groupPoints"]()}
                value={tier.points.group}
                onChange={points("group")}
              />
            </div>
          </Row>
        );
      })}
      {!locked && (
        <NewTier addRef={handOff.ref(ADD_TIER)} onAdd={(label) => change(addTier(value, label))} />
      )}
    </>
  );
}

// The label is typed first, since a Tier's key comes from it once and never
// changes. Add stays enabled: an empty label is refused on its field.
function NewTier({
  addRef,
  onAdd,
}: {
  addRef: (element: HTMLElement | null) => void;
  onAdd: (label: string) => void;
}) {
  const [label, setLabel] = useState("");
  const { formRef, error, refuse } = useFieldRefusal<HTMLDivElement>();
  const add = () => {
    if (refuse(label.trim() === "" ? m["configuration.newTierLabelRequired"]() : null)) return;
    onAdd(label.trim());
    setLabel("");
  };
  return (
    <div ref={formRef} className="flex flex-wrap items-end gap-2">
      <Field label={m["configuration.newTierLabel"]()} error={error}>
        <Input value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <Button ref={addRef} variant="outline" onClick={add}>
        {m["configuration.addTier"]()}
      </Button>
    </div>
  );
}

function CapRows({ value, change, issues, locked }: Editing) {
  const handOff = useHandOff();
  const setCap = (index: number, cap: Cap) =>
    change({ ...value, caps: value.caps.map((c, i) => (i === index ? cap : c)) });
  // Caps have no key of their own, so a row is its position: after a removal
  // the next Cap takes this one's place, trigger and all.
  const remove = (index: number) => {
    change(removeCap(value, index));
    handOff.focus(index + 1 < value.caps.length ? String(index) : ADD_CAP);
  };

  return (
    <>
      {value.caps.map((cap, index) => {
        const name = m["configuration.cap"]({ n: index + 1 });
        return (
          <Row
            key={index}
            title={name}
            actions={
              !locked && (
                <RowActions
                  name={name}
                  triggerRef={handOff.ref(String(index))}
                  onRemove={() => remove(index)}
                />
              )
            }
          >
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
              <NumberField
                issues={issues}
                path={`caps.${index}.max`}
                label={m["configuration.maximum"]()}
                value={cap.max}
                onChange={(max) => setCap(index, { ...cap, max })}
              />
              <Field label={m["configuration.capCounts"]()}>
                <Select
                  value={cap.counts}
                  onValueChange={(counts) => setCap(index, { ...cap, counts })}
                  options={CAP_COUNTS}
                  disabled={locked}
                />
              </Field>
            </div>
          </Row>
        );
      })}
      {!locked && (
        <div>
          <Button
            ref={handOff.ref(ADD_CAP)}
            variant="outline"
            onClick={() => change(addCap(value))}
          >
            {m["configuration.addCap"]()}
          </Button>
        </div>
      )}
    </>
  );
}

function GroupRuleFields({ value, change, issues, locked }: Editing) {
  const { groupRule } = value.scoring;
  const setRule = (rule: Configuration["scoring"]["groupRule"]) =>
    change({ ...value, scoring: { ...value.scoring, groupRule: rule } });
  return (
    <div className={grid}>
      <Field label={m["configuration.groupRuleKind"]()}>
        <Select
          value={groupRule.kind}
          onValueChange={(kind) => {
            if (kind === groupRule.kind) return;
            setRule(kind === "ratio" ? { kind, min: 0.5 } : { kind, min: 2 });
          }}
          options={GROUP_RULE_KINDS}
          disabled={locked}
        />
      </Field>
      <NumberField
        issues={issues}
        path="scoring.groupRule.min"
        label={m["configuration.minimum"]()}
        value={groupRule.min}
        onChange={(min) => setRule({ ...groupRule, min })}
        step={groupRule.kind === "ratio" ? "any" : "1"}
      />
    </div>
  );
}

/** A min/max pair of number fields at `path`. */
function RangeFields({
  issues,
  path,
  range,
  onChange,
}: {
  issues: readonly ConfigurationIssue[];
  path: string;
  range: { min: number; max: number };
  onChange: (range: { min: number; max: number }) => void;
}) {
  return (
    <div className={grid}>
      <NumberField
        issues={issues}
        path={`${path}.min`}
        label={m["configuration.minimum"]()}
        value={range.min}
        onChange={(min) => onChange({ ...range, min })}
      />
      <NumberField
        issues={issues}
        path={`${path}.max`}
        label={m["configuration.maximum"]()}
        value={range.max}
        onChange={(max) => onChange({ ...range, max })}
      />
    </div>
  );
}

function ReviewFields({ value, change, locked }: Editing) {
  const modes = [
    ["entries", m["configuration.reviewEntries"]()],
    ["missionClaims", m["configuration.reviewMissionClaims"]()],
  ] as const;
  return (
    <div className={grid}>
      {modes.map(([key, label]) => (
        <Field key={key} label={label}>
          <Select
            value={value.review[key]}
            onValueChange={(mode) => change({ ...value, review: { ...value.review, [key]: mode } })}
            options={REVIEW_MODES}
            disabled={locked}
          />
        </Field>
      ))}
    </div>
  );
}

/**
 * A Configuration as seven side-labelled sections, each field showing its
 * configurationIssues entry inline. Presentational: the caller owns the value.
 * Read-only for a snapshot or an ended Competition, which also drops the
 * add and row Actions controls.
 */
export function ConfigurationForm({ value, onChange, issues, timezoneLocked, readOnly }: Props) {
  const locked = readOnly || onChange === undefined;
  const editing: Editing = { value, change: (next) => onChange?.(next), issues, locked };
  const evidence = value.entry.evidencePerParticipation;

  // A stored zone missing from the list stays selectable, so the picker never
  // shows a zone the Configuration does not hold.
  const zones = TIMEZONES.includes(value.timezone) ? TIMEZONES : [value.timezone, ...TIMEZONES];

  return (
    <fieldset disabled={locked} className="flex min-w-0 flex-col gap-6">
      <FormSection
        title={m["configuration.section.timezone"]()}
        reason={m["configuration.reason.timezone"]()}
      >
        <Field
          label={m["configuration.timezone"]()}
          hint={timezoneLocked ? m["configuration.timezoneLocked"]() : undefined}
          error={issueMessage(issueAt(issues, "timezone"))}
        >
          <Combobox
            items={zones}
            value={value.timezone}
            onValueChange={(timezone) => editing.change({ ...value, timezone })}
            itemToStringLabel={(zone) => zone}
            isItemEqualToValue={(zone, selected) => zone === selected}
            itemKey={(zone) => zone}
            empty={m["profile.timezoneEmpty"]()}
            disabled={locked || timezoneLocked}
          />
        </Field>
      </FormSection>

      <FormSection
        title={m["configuration.section.tiers"]()}
        reason={m["configuration.reason.tiers"]()}
      >
        <TierRows {...editing} />
      </FormSection>

      <FormSection
        title={m["configuration.section.groupRule"]()}
        reason={m["configuration.reason.groupRule"]()}
      >
        <GroupRuleFields {...editing} />
      </FormSection>

      <FormSection
        title={m["configuration.section.evidence"]()}
        reason={m["configuration.reason.evidence"]()}
      >
        <RangeFields
          issues={issues}
          path="entry.evidencePerParticipation"
          range={evidence}
          onChange={(range) =>
            editing.change({
              ...value,
              entry: { ...value.entry, evidencePerParticipation: range },
            })
          }
        />
      </FormSection>

      <FormSection
        title={m["configuration.section.review"]()}
        reason={m["configuration.reason.review"]()}
      >
        <ReviewFields {...editing} />
      </FormSection>

      <FormSection
        title={m["configuration.section.caps"]()}
        reason={m["configuration.reason.caps"]()}
      >
        <CapRows {...editing} />
      </FormSection>

      <FormSection
        title={m["configuration.section.teamSize"]()}
        reason={m["configuration.reason.teamSize"]()}
      >
        <RangeFields
          issues={issues}
          path="teamSize"
          range={value.teamSize}
          onChange={(teamSize) => editing.change({ ...value, teamSize })}
        />
      </FormSection>
    </fieldset>
  );
}
