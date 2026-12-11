export { missionclaim_section_entries1 as "missionClaim.section.entries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_Entries1Inputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Missionclaim_Section_Entries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_entries1: ((inputs?: Missionclaim_Section_Entries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_Entries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
