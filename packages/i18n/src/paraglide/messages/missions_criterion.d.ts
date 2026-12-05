export { missions_criterion as "missions.criterion" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Missions_CriterionInputs = {};
/**
* | output |
* | --- |
* | "Criterion" |
*
* @param {Missions_CriterionInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const missions_criterion: ((inputs?: Missions_CriterionInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Missions_CriterionInputs, {
    locale?: "en" | "pt";
}, {}>;
