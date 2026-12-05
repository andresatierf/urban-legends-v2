export { missionclaim_approved1 as "missionClaim.approved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Approved1Inputs = {};
/**
* | output |
* | --- |
* | "Claim approved." |
*
* @param {Missionclaim_Approved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_approved1: ((inputs?: Missionclaim_Approved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Approved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
