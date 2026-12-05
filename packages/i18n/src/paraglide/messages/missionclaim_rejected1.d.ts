export { missionclaim_rejected1 as "missionClaim.rejected" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Rejected1Inputs = {};
/**
* | output |
* | --- |
* | "Claim rejected." |
*
* @param {Missionclaim_Rejected1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_rejected1: ((inputs?: Missionclaim_Rejected1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Rejected1Inputs, {
    locale?: "en" | "pt";
}, {}>;
