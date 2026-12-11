export { missionclaim_section_proof1 as "missionClaim.section.proof" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_Proof1Inputs = {};
/**
* | output |
* | --- |
* | "Proof" |
*
* @param {Missionclaim_Section_Proof1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_proof1: ((inputs?: Missionclaim_Section_Proof1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_Proof1Inputs, {
    locale?: "en" | "pt";
}, {}>;
