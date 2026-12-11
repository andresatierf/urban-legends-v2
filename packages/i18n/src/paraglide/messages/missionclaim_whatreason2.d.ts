export { missionclaim_whatreason2 as "missionClaim.whatReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Whatreason2Inputs = {};
/**
* | output |
* | --- |
* | "Anything the Reviewer should know about the claim." |
*
* @param {Missionclaim_Whatreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_whatreason2: ((inputs?: Missionclaim_Whatreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Whatreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
