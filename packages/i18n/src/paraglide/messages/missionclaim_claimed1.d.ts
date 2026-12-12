export { missionclaim_claimed1 as "missionClaim.claimed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Claimed1Inputs = {};
/**
* | output |
* | --- |
* | "Claimed" |
*
* @param {Missionclaim_Claimed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_claimed1: ((inputs?: Missionclaim_Claimed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Claimed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
