export { missionclaim_section_proofreason2 as "missionClaim.section.proofReason" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_Proofreason2Inputs = {};
/**
* | output |
* | --- |
* | "Photos that show the Mission was done." |
*
* @param {Missionclaim_Section_Proofreason2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_proofreason2: ((inputs?: Missionclaim_Section_Proofreason2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_Proofreason2Inputs, {
    locale?: "en" | "pt";
}, {}>;
