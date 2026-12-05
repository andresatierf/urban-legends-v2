export { missionclaim_currentevidence2 as "missionClaim.currentEvidence" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Currentevidence2Inputs = {};
/**
* | output |
* | --- |
* | "The claim's evidence" |
*
* @param {Missionclaim_Currentevidence2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_currentevidence2: ((inputs?: Missionclaim_Currentevidence2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Currentevidence2Inputs, {
    locale?: "en" | "pt";
}, {}>;
