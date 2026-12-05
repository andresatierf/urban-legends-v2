export { missionclaim_evidence1 as "missionClaim.evidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Evidence1Inputs = {};
/**
* | output |
* | --- |
* | "Evidence" |
*
* @param {Missionclaim_Evidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_evidence1: ((inputs?: Missionclaim_Evidence1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Evidence1Inputs, {
    locale?: "en" | "pt";
}, {}>;
