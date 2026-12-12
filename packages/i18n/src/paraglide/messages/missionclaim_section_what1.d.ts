export { missionclaim_section_what1 as "missionClaim.section.what" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missionclaim_Section_What1Inputs = {};
/**
* | output |
* | --- |
* | "What" |
*
* @param {Missionclaim_Section_What1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missionclaim_section_what1: ((inputs?: Missionclaim_Section_What1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missionclaim_Section_What1Inputs, {
    locale?: "en" | "pt";
}, {}>;
