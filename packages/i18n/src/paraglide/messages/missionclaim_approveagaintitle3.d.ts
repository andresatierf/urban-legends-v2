export { missionclaim_approveagaintitle3 as "missionClaim.approveAgainTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Approveagaintitle3Inputs = {};
/**
* | output |
* | --- |
* | "Approve this claim again?" |
*
* @param {Missionclaim_Approveagaintitle3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_approveagaintitle3: ((inputs?: Missionclaim_Approveagaintitle3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Approveagaintitle3Inputs, {
    locale?: "en" | "pt";
}, {}>;
