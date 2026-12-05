export { mission_criterion as "mission.criterion" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_CriterionInputs = {};
/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Mission_CriterionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_criterion: ((inputs?: Mission_CriterionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_CriterionInputs, {
    locale?: "en" | "pt";
}, {}>;
