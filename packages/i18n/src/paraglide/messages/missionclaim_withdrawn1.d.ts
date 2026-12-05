export { missionclaim_withdrawn1 as "missionClaim.withdrawn" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Withdrawn1Inputs = {};
/**
* | output |
* | --- |
* | "Claim withdrawn." |
*
* @param {Missionclaim_Withdrawn1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_withdrawn1: ((inputs?: Missionclaim_Withdrawn1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Withdrawn1Inputs, {
    locale?: "en" | "pt";
}, {}>;
