export { missionclaim_linkentries2 as "missionClaim.linkEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Linkentries2Inputs = {};
/**
* | output |
* | --- |
* | "Link entries (optional)" |
*
* @param {Missionclaim_Linkentries2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_linkentries2: ((inputs?: Missionclaim_Linkentries2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Linkentries2Inputs, {
    locale?: "en" | "pt";
}, {}>;
