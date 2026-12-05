export { missionclaim_saved1 as "missionClaim.saved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Saved1Inputs = {};
/**
* | output |
* | --- |
* | "Claim updated." |
*
* @param {Missionclaim_Saved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_saved1: ((inputs?: Missionclaim_Saved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Saved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
