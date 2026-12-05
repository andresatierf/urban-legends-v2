export { missionclaim_nolinkableentries3 as "missionClaim.noLinkableEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Nolinkableentries3Inputs = {};
/**
* | output |
* | --- |
* | "Your team has no entries to link yet." |
*
* @param {Missionclaim_Nolinkableentries3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_nolinkableentries3: ((inputs?: Missionclaim_Nolinkableentries3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Nolinkableentries3Inputs, {
    locale?: "en" | "pt";
}, {}>;
