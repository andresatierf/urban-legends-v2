import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";
import { SectionPlaceholder } from "~/components/states";

export const Route = createFileRoute("/c/$competitionId/_signedIn/manage/configuration")({
  component: () => <SectionPlaceholder title={m["section.configuration"]()} />,
});
