export { missionclaim_section_entriesreason2 as "missionClaim.section.entriesReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_Entriesreason2Inputs = {};
/**
* | output |
* | --- |
* | "Link the Team's Entries that show it." |
*
* @param {Missionclaim_Section_Entriesreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_entriesreason2: ((inputs?: Missionclaim_Section_Entriesreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_Entriesreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
