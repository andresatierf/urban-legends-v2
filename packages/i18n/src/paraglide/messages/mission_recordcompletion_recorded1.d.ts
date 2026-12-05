export { mission_recordcompletion_recorded1 as "mission.recordCompletion.recorded" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Recorded1Inputs = {};
/**
* | output |
* | --- |
* | "Completion recorded." |
*
* @param {Mission_Recordcompletion_Recorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_recorded1: ((inputs?: Mission_Recordcompletion_Recorded1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Recorded1Inputs, {
    locale?: "en" | "pt";
}, {}>;
