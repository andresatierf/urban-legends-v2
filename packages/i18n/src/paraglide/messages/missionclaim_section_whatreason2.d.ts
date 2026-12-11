export { missionclaim_section_whatreason2 as "missionClaim.section.whatReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_Whatreason2Inputs = {};
/**
* | output |
* | --- |
* | "Tell the Reviewer what the Team did." |
*
* @param {Missionclaim_Section_Whatreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_whatreason2: ((inputs?: Missionclaim_Section_Whatreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_Whatreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
