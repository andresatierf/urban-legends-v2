export { mission_changedmeanwhile1 as "mission.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Changedmeanwhile1Inputs = {};
/**
* | output |
* | --- |
* | "This mission changed in the meantime. Check it and try again." |
*
* @param {Mission_Changedmeanwhile1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_changedmeanwhile1: ((inputs?: Mission_Changedmeanwhile1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Changedmeanwhile1Inputs, {
    locale?: "en" | "pt";
}, {}>;
