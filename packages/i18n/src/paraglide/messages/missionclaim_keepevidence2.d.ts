export { missionclaim_keepevidence2 as "missionClaim.keepEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Keepevidence2Inputs = {};
/**
* | output |
* | --- |
* | "Keep current evidence" |
*
* @param {Missionclaim_Keepevidence2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_keepevidence2: ((inputs?: Missionclaim_Keepevidence2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Keepevidence2Inputs, {
    locale?: "en" | "pt";
}, {}>;
