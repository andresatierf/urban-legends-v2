export { mission_recordcompletion_submit1 as "mission.recordCompletion.submit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Mission_Recordcompletion_Submit1Inputs = {};
/**
* | output |
* | --- |
* | "Record" |
*
* @param {Mission_Recordcompletion_Submit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const mission_recordcompletion_submit1: ((inputs?: Mission_Recordcompletion_Submit1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Mission_Recordcompletion_Submit1Inputs, {
    locale?: "en" | "pt";
}, {}>;
