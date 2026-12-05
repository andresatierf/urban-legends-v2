export { missionclaim_approvetitle2 as "missionClaim.approveTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Approvetitle2Inputs = {};
/**
* | output |
* | --- |
* | "Approve this claim?" |
*
* @param {Missionclaim_Approvetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_approvetitle2: ((inputs?: Missionclaim_Approvetitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Approvetitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
