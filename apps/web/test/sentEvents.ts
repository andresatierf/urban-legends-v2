import type { ClientEvents } from "@urban-legends/domain";
import type { recordingTelemetry } from "./recordingTelemetry";

/** The events with these names that a signed-in User's app sent, in order, as `[name, properties]`. */
export function sentEvents(
  { events }: Pick<ReturnType<typeof recordingTelemetry>, "events">,
  ...names: (keyof ClientEvents)[]
) {
  return events
    .filter(({ user, name }) => user !== undefined && names.includes(name))
    .map(({ name, properties }) => [name, properties]);
}
