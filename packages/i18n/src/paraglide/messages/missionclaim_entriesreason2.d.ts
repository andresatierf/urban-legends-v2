export { missionclaim_entriesreason2 as "missionClaim.entriesReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Entriesreason2Inputs = {};
/**
* | output |
* | --- |
* | "Your Team's entries that count towards this Mission." |
*
* @param {Missionclaim_Entriesreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_entriesreason2: ((inputs?: Missionclaim_Entriesreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Entriesreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
