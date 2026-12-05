export { mission_recordcompletion_description1 as "mission.recordCompletion.description" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Description1Inputs = {};
/**
* | output |
* | --- |
* | "For a completion you saw. The team gets the mission's points at once." |
*
* @param {Mission_Recordcompletion_Description1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_description1: ((inputs?: Mission_Recordcompletion_Description1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Description1Inputs, {
    locale?: "en" | "pt";
}, {}>;
