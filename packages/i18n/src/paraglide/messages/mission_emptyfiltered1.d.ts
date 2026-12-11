export { mission_emptyfiltered1 as "mission.emptyFiltered" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Emptyfiltered1Inputs = {};
/**
* | output |
* | --- |
* | "No missions match this filter." |
*
* @param {Mission_Emptyfiltered1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_emptyfiltered1: ((inputs?: Mission_Emptyfiltered1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Emptyfiltered1Inputs, {
    locale?: "en" | "pt";
}, {}>;
